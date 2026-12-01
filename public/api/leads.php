<?php
/**
 * Sovereign Lead Intake Conduit (PHP / LiteSpeed Hostinger)
 * Native endpoint at https://klayconsultants.com/api/leads
 *
 * Persists leads directly to Turso Cloud libSQL via HTTP pipeline
 * and maintains an immutable local append-only vault.
 */

ini_set('display_errors', '0');
error_reporting(E_ALL);

require_once __DIR__ . '/bootstrap.php';

function enforceLeadRateLimit($ip) {
    $window = 15 * 60;
    $maxRequests = 20;
    $now = time();
    $file = sys_get_temp_dir() . '/klay_leads_rate_' . md5($ip) . '.json';

    $fp = @fopen($file, 'c+');
    if (!$fp) {
        return ['limited' => false, 'retryAfter' => 0];
    }

    $result = ['limited' => false, 'retryAfter' => 0];
    if (flock($fp, LOCK_EX)) {
        $raw = stream_get_contents($fp);
        $decoded = json_decode((string)$raw, true);
        $timestamps = [];
        if (is_array($decoded)) {
            $timestamps = array_values(array_filter($decoded, function ($t) use ($now, $window) {
                return is_int($t) && ($now - $t) < $window;
            }));
        }

        if (count($timestamps) >= $maxRequests) {
            $oldest = min($timestamps);
            $retryAfter = max(1, ($oldest + $window) - $now);
            $result = ['limited' => true, 'retryAfter' => $retryAfter];
        } else {
            $timestamps[] = $now;
            ftruncate($fp, 0);
            rewind($fp);
            fwrite($fp, json_encode($timestamps));
            fflush($fp);
        }
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    return $result;
}

$secrets = klayLoadSecrets();
klayApplyCors(
    $secrets,
    'POST, OPTIONS',
    'Content-Type, Authorization, X-Requested-With',
    true,
    'success'
);

// Only POST allowed
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method Not Allowed']);
    exit;
}

// File-backed per-IP sliding-window rate limit (20 requests / 15 min)
$clientIp = klayResolveClientIp();
$rateLimit = enforceLeadRateLimit($clientIp);
if ($rateLimit['limited']) {
    header('Retry-After: ' . (int)$rateLimit['retryAfter']);
    http_response_code(429);
    echo json_encode([
        'success' => false,
        'error' => 'Too many requests. Please try again later.',
        'retryAfter' => (int)$rateLimit['retryAfter'],
    ]);
    exit;
}

// Read raw JSON body
$rawBody = file_get_contents('php://input');
if (strlen((string)$rawBody) > 32768) {
    http_response_code(413);
    echo json_encode(['success' => false, 'error' => 'Payload too large']);
    exit;
}
$data = json_decode((string)$rawBody, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid JSON payload']);
    exit;
}

// Extraction & Sanitization
$name = trim(strip_tags((string)($data['name'] ?? '')));
$email = trim(strip_tags((string)($data['email'] ?? '')));
$phone = trim(strip_tags((string)($data['phone'] ?? '')));
$budget = trim(strip_tags((string)($data['budget'] ?? '')));
$jurisdiction = trim(strip_tags((string)($data['jurisdiction'] ?? 'UAE')));
$activity = trim(strip_tags((string)($data['activity'] ?? 'General')));
$timeline = trim(strip_tags((string)($data['timeline'] ?? '')));
$notes = trim(strip_tags((string)($data['notes'] ?? '')));
$source = trim(strip_tags((string)($data['source'] ?? 'website')));
$visaCount = isset($data['visaCount']) ? (int)$data['visaCount'] : 0;

// Validation limits
if (empty($name)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Name is required']);
    exit;
}
if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Valid email address is required']);
    exit;
}
if (empty($phone)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Phone number is required']);
    exit;
}

// Enforce max lengths
$name = substr($name, 0, 100);
$email = substr($email, 0, 120);
$phone = substr($phone, 0, 50);
$budget = substr($budget, 0, 80);
$jurisdiction = substr($jurisdiction, 0, 100);
$activity = substr($activity, 0, 120);
$timeline = substr($timeline, 0, 80);
$notes = substr($notes, 0, 2000);
$source = substr($source, 0, 100);

// Generate Sovereign Reference ID
$refNum = !empty($data['referenceNumber']) ? trim(strip_tags((string)$data['referenceNumber'])) : '';
if (!preg_match('/^KLAY-\d{4}-[A-Z0-9]+$/', $refNum)) {
    $randomHex = strtoupper(bin2hex(random_bytes(4)));
    $refNum = 'KLAY-' . date('Y') . '-' . $randomHex;
}
$leadId = $refNum;
$timestamp = gmdate('Y-m-d\TH:i:s.v\Z');

$leadRecord = [
    'id' => $leadId,
    'reference_number' => $refNum,
    'timestamp' => $timestamp,
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'budget' => $budget,
    'jurisdiction' => $jurisdiction,
    'activity' => $activity,
    'timeline' => $timeline,
    'visa_count' => $visaCount,
    'notes' => $notes,
    'source' => $source,
    'platform' => 'hostinger-litespeed',
    'status' => 'New',
    'created_at' => $timestamp,
    'updated_at' => $timestamp,
];

// Tier 1: Local Append-Only Vault
$vaultDirs = [
    dirname(dirname(__DIR__)) . '/leads_vault.jsonl',
    __DIR__ . '/../../leads_vault.jsonl',
    __DIR__ . '/../data/leads_vault.jsonl',
    sys_get_temp_dir() . '/klay_leads_vault.jsonl'
];
foreach ($vaultDirs as $vaultPath) {
    $dir = dirname($vaultPath);
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $written = @file_put_contents($vaultPath, json_encode($leadRecord, JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX);
    if ($written !== false) {
        break;
    }
}

// Tier 2: Turso Cloud LibSQL HTTP Pipeline
$tursoCfg = klayGetTursoConfig($secrets);
$tursoUrl = $tursoCfg['url'];
$tursoToken = $tursoCfg['token'];

$sql = "INSERT INTO leads (id, reference_number, timestamp, name, email, phone, budget, jurisdiction, activity, timeline, visa_count, notes, source, platform, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

$args = [
    ['type' => 'text', 'value' => (string)$leadRecord['id']],
    ['type' => 'text', 'value' => (string)$leadRecord['reference_number']],
    ['type' => 'text', 'value' => (string)$leadRecord['timestamp']],
    ['type' => 'text', 'value' => (string)$leadRecord['name']],
    ['type' => 'text', 'value' => (string)$leadRecord['email']],
    ['type' => 'text', 'value' => (string)$leadRecord['phone']],
    ['type' => 'text', 'value' => (string)$leadRecord['budget']],
    ['type' => 'text', 'value' => (string)$leadRecord['jurisdiction']],
    ['type' => 'text', 'value' => (string)$leadRecord['activity']],
    ['type' => 'text', 'value' => (string)$leadRecord['timeline']],
    ['type' => 'integer', 'value' => (string)$leadRecord['visa_count']],
    ['type' => 'text', 'value' => (string)$leadRecord['notes']],
    ['type' => 'text', 'value' => (string)$leadRecord['source']],
    ['type' => 'text', 'value' => (string)$leadRecord['platform']],
    ['type' => 'text', 'value' => (string)$leadRecord['status']],
    ['type' => 'text', 'value' => (string)$leadRecord['created_at']],
    ['type' => 'text', 'value' => (string)$leadRecord['updated_at']],
];

$pipelinePayload = json_encode([
    'requests' => [
        [
            'type' => 'execute',
            'stmt' => [
                'sql' => $sql,
                'args' => $args,
            ]
        ],
        ['type' => 'close']
    ]
]);

$tursoSuccess = false;
if (function_exists('curl_init')) {
    $ch = curl_init($tursoUrl);
    if ($ch !== false) {
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $pipelinePayload);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $tursoToken,
            'Content-Type: application/json'
        ]);
        curl_setopt($ch, CURLOPT_TIMEOUT, 6);

        $tursoResponse = curl_exec($ch);
        $tursoErrno = curl_errno($ch);
        $tursoErr = $tursoErrno ? curl_error($ch) : '';
        $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($tursoErrno !== 0) {
            error_log("[Klay Turso] Lead insert failed (curl errno {$tursoErrno}: {$tursoErr}) for ref {$refNum}");
        } elseif ($httpCode === 200 && $tursoResponse) {
            $resObj = json_decode($tursoResponse, true);
            if (isset($resObj['results'][0]['type']) && $resObj['results'][0]['type'] === 'ok') {
                $tursoSuccess = true;
            } else {
                error_log("[Klay Turso] Lead insert returned non-ok pipeline result for ref {$refNum}");
            }
        } else {
            error_log("[Klay Turso] Lead insert returned HTTP {$httpCode} for ref {$refNum}");
        }
    }
}

// Tier 3: ntfy Push Alert (full lead details + WhatsApp/Call actions when private topic is configured)
if (function_exists('curl_init')) {
    $ntfyOrigin = null;
    $ntfyTopicName = null;
    $isPrivateNtfy = false;

    $ntfyTopicUrl = klayGetSecret($secrets, ['NTFY_TOPIC_URL', 'ntfyTopicUrl']);
    if ($ntfyTopicUrl !== null) {
        $parsedNtfy = parse_url($ntfyTopicUrl);
        $segments = array_values(array_filter(explode('/', trim((string)($parsedNtfy['path'] ?? ''), '/'))));
        if (
            !empty($parsedNtfy['scheme']) &&
            strtolower($parsedNtfy['scheme']) === 'https' &&
            !empty($parsedNtfy['host']) &&
            count($segments) === 1
        ) {
            $ntfyOrigin = 'https://' . $parsedNtfy['host'] . (isset($parsedNtfy['port']) ? ':' . (int)$parsedNtfy['port'] : '');
            $ntfyTopicName = $segments[0];
            $isPrivateNtfy = true;
        } else {
            error_log("[Klay ntfy] Invalid NTFY_TOPIC_URL scheme/host/topic; skipping alert for ref {$refNum}");
        }
    } else {
        $ntfyTopic = klayGetSecret($secrets, ['NTFY_LEAD_TOPIC', 'ntfyLeadTopic', 'ntfyTopic']);
        if ($ntfyTopic !== null) {
            $isPrivateNtfy = true;
            if (stripos($ntfyTopic, 'https://') === 0) {
                $parsedNtfy = parse_url($ntfyTopic);
                $segments = array_values(array_filter(explode('/', trim((string)($parsedNtfy['path'] ?? ''), '/'))));
                if (!empty($parsedNtfy['host']) && count($segments) === 1) {
                    $ntfyOrigin = 'https://' . $parsedNtfy['host'] . (isset($parsedNtfy['port']) ? ':' . (int)$parsedNtfy['port'] : '');
                    $ntfyTopicName = $segments[0];
                }
            } else {
                $ntfyOrigin = 'https://ntfy.sh';
                $ntfyTopicName = ltrim($ntfyTopic, '/');
            }
        } else {
            // shortcut: fallback kept until hostinger klay-secrets.php is uploaded, remove after rotation
            $ntfyOrigin = 'https://ntfy.sh';
            $ntfyTopicName = 'klay_leads_2026';
        }
    }

    if ($ntfyOrigin !== null && $ntfyTopicName !== null && $ntfyTopicName !== '') {
        if ($isPrivateNtfy) {
            $cleanDigits = preg_replace('/\D+/', '', $phone);
            if (strpos($cleanDigits, '05') === 0) {
                $cleanDigits = '971' . substr($cleanDigits, 1);
            } elseif (strpos($cleanDigits, '9710') === 0) {
                $cleanDigits = '971' . substr($cleanDigits, 4);
            }

            $cleanTel = preg_replace('/[^\d+]/', '', $phone);
            if (strpos($cleanTel, '05') === 0) {
                $cleanTel = '+971' . substr($cleanTel, 1);
            } elseif ($cleanTel !== '' && $cleanTel[0] !== '+' && $cleanDigits !== '') {
                $cleanTel = '+' . $cleanDigits;
            }

            $waText = "Hello {$name}, thank you for contacting Klay Consultants regarding your {$jurisdiction} setup. How may our legal desk assist you?";
            $waUrl = $cleanDigits !== '' ? 'https://wa.me/' . $cleanDigits . '?text=' . rawurlencode($waText) : '';
            $callUrl = $cleanTel !== '' ? 'tel:' . $cleanTel : '';

            $msgLines = [
                "🆔 Ref: {$refNum}",
                "🏛️ {$jurisdiction} · {$activity}",
            ];
            if ($budget !== '') {
                $msgLines[] = "💰 Budget: {$budget}";
            }
            if ($timeline !== '') {
                $msgLines[] = "⏱️ Timeline: {$timeline}";
            }
            if ($visaCount > 0) {
                $msgLines[] = "🛂 Visas: {$visaCount}";
            }
            $msgLines[] = "✉️ {$email}";
            $msgLines[] = "📞 {$phone}";
            if ($source !== '') {
                $msgLines[] = "📍 Source: {$source}";
            }
            if ($notes !== '') {
                $msgLines[] = "📝 Notes: {$notes}";
            }

            $actions = [];
            if ($waUrl !== '') {
                $actions[] = [
                    'action' => 'view',
                    'label' => '💬 WhatsApp Lead',
                    'url' => $waUrl,
                    'clear' => true,
                ];
            }
            if ($callUrl !== '') {
                $actions[] = [
                    'action' => 'view',
                    'label' => '📞 Call Lead',
                    'url' => $callUrl,
                    'clear' => true,
                ];
            }

            $ntfyPayload = [
                'topic' => $ntfyTopicName,
                'title' => "🏛️ New Klay Lead: {$name}",
                'priority' => 4,
                'tags' => ['briefcase', 'dubai', 'whatsapp'],
                'message' => implode("\n", $msgLines),
            ];
            if ($waUrl !== '') {
                $ntfyPayload['click'] = $waUrl;
            }
            if (!empty($actions)) {
                $ntfyPayload['actions'] = $actions;
            }

            $ntfyEndpoint = $ntfyOrigin;
            $ntfyBody = json_encode($ntfyPayload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            $ntfyHeaders = ['Content-Type: application/json'];
        } else {
            // Public fallback topic keeps PII stripped
            $ntfyEndpoint = $ntfyOrigin . '/' . rawurlencode($ntfyTopicName);
            $ntfyBody = "New intake dossier received. Reference: {$refNum}";
            $ntfyHeaders = [
                'Title: New Intake Dossier',
                'Tags: briefcase,incoming_envelope',
                'Priority: 4'
            ];
        }

        $ntfyCh = curl_init($ntfyEndpoint);
        if ($ntfyCh !== false) {
            curl_setopt($ntfyCh, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ntfyCh, CURLOPT_POST, true);
            curl_setopt($ntfyCh, CURLOPT_POSTFIELDS, $ntfyBody);
            curl_setopt($ntfyCh, CURLOPT_HTTPHEADER, $ntfyHeaders);
            curl_setopt($ntfyCh, CURLOPT_TIMEOUT, 3);
            $ntfyResponse = curl_exec($ntfyCh);
            $ntfyErrno = curl_errno($ntfyCh);
            $ntfyErr = $ntfyErrno ? curl_error($ntfyCh) : '';
            $ntfyHttpCode = (int)curl_getinfo($ntfyCh, CURLINFO_HTTP_CODE);
            curl_close($ntfyCh);

            if ($ntfyErrno !== 0) {
                error_log("[Klay ntfy] Alert failed (curl errno {$ntfyErrno}: {$ntfyErr}) for ref {$refNum}");
            } elseif ($ntfyHttpCode < 200 || $ntfyHttpCode >= 300 || $ntfyResponse === false) {
                error_log("[Klay ntfy] Alert returned HTTP {$ntfyHttpCode} for ref {$refNum}");
            }
        }
    }
}

// Return 201 Created
http_response_code(201);
echo json_encode([
    'success' => true,
    'leadId' => $leadId,
    'referenceNumber' => $refNum,
    'tursoPersisted' => $tursoSuccess,
    'message' => "Lead received and registered under {$refNum}"
]);
