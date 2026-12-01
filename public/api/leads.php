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

/**
 * Load external secrets from klay-secrets.php (outside webroot) and environment variables.
 */
function klayLoadSecrets() {
    $secrets = [];
    $secretsFile = dirname(__DIR__, 2) . '/klay-secrets.php';
    if (is_file($secretsFile) && is_readable($secretsFile)) {
        $loaded = include $secretsFile;
        if (is_array($loaded)) {
            $secrets = $loaded;
        } else {
            $defined = get_defined_vars();
            unset($defined['secrets'], $defined['secretsFile'], $defined['loaded']);
            foreach ($defined as $k => $v) {
                if (is_string($v) && $v !== '') {
                    $secrets[$k] = $v;
                }
            }
        }
    }
    return $secrets;
}

function klayGetSecret($secrets, $keys) {
    foreach ((array)$keys as $key) {
        if (isset($secrets[$key]) && is_string($secrets[$key]) && trim($secrets[$key]) !== '') {
            return trim($secrets[$key]);
        }
        if (defined($key)) {
            $val = constant($key);
            if (is_string($val) && trim($val) !== '') {
                return trim($val);
            }
        }
        $envVal = getenv($key);
        if ($envVal !== false && trim($envVal) !== '') {
            return trim($envVal);
        }
        if (isset($_ENV[$key]) && is_string($_ENV[$key]) && trim($_ENV[$key]) !== '') {
            return trim($_ENV[$key]);
        }
    }
    return null;
}

function klayNormalizeTursoPipelineUrl($url) {
    $url = trim((string)$url);
    if (stripos($url, 'libsql://') === 0) {
        $url = 'https://' . substr($url, 9);
    }
    $url = rtrim($url, '/');
    if (substr($url, -12) !== '/v2/pipeline') {
        $url .= '/v2/pipeline';
    }
    return $url;
}

function resolveLeadClientIp() {
    // Strictly use REMOTE_ADDR; never trust spoofable X-Forwarded-For / X-Real-IP headers.
    $remoteAddr = trim((string)($_SERVER['REMOTE_ADDR'] ?? ''));
    if ($remoteAddr !== '' && filter_var($remoteAddr, FILTER_VALIDATE_IP)) {
        return $remoteAddr;
    }
    return '127.0.0.1';
}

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

// Security Headers & CORS
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = [
    'https://klayconsultants.com',
    'https://www.klayconsultants.com',
    'https://uat.klayconsultants.com',
    'https://staging.klayconsultants.com',
    'https://klay-consulting-staging.netlify.app',
    'http://localhost:5173',
    'http://localhost:3000'
];
$configuredSiteUrl = klayGetSecret($secrets, ['SITE_URL', 'VITE_SITE_URL']);
if ($configuredSiteUrl) {
    $parsedSite = parse_url($configuredSiteUrl);
    if (!empty($parsedSite['scheme']) && !empty($parsedSite['host'])) {
        $siteOrigin = $parsedSite['scheme'] . '://' . $parsedSite['host'] . (isset($parsedSite['port']) ? ':' . $parsedSite['port'] : '');
        if (!in_array($siteOrigin, $allowedOrigins, true)) {
            $allowedOrigins[] = $siteOrigin;
        }
    }
}

$isAllowedOrigin = $origin !== '' && in_array($origin, $allowedOrigins, true);
if ($isAllowedOrigin) {
    header("Access-Control-Allow-Origin: {$origin}");
    header('Access-Control-Allow-Credentials: true');
}

header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Vary: Origin');
header('Content-Type: application/json; charset=utf-8');

// Handle CORS Preflight
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    if ($origin !== '' && !$isAllowedOrigin) {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'Origin not allowed']);
        exit;
    }
    http_response_code(204);
    exit;
}

// Only POST allowed
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method Not Allowed']);
    exit;
}

// File-backed per-IP sliding-window rate limit (20 requests / 15 min)
$clientIp = resolveLeadClientIp();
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
$rawTursoUrl = klayGetSecret($secrets, ['TURSO_DATABASE_URL', 'tursoUrl', 'TURSO_URL']);
if ($rawTursoUrl !== null) {
    $tursoUrl = klayNormalizeTursoPipelineUrl($rawTursoUrl);
} else {
    // shortcut: fallback kept until hostinger klay-secrets.php is uploaded, remove after rotation
    $tursoUrl = 'https://klay-db-klayconsultant.aws-eu-central-1.turso.io/v2/pipeline';
}

$tursoToken = klayGetSecret($secrets, ['TURSO_AUTH_TOKEN', 'tursoToken']);
if ($tursoToken === null) {
    // shortcut: fallback kept until hostinger klay-secrets.php is uploaded, remove after rotation
    $tursoToken = 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTQ4MjMyMDYsImlkIjoiMDFhMWUzY2MtOTYwMS03NmRmLWI3ZmQtYWI5ZjJiMzlkZGNhIiwia2lkIjoieVdMUFZUdmU4MXVJakVaUEVDTWdFUzZOcTdvTjV6cVZYeXZJWk5kcnEzZyIsInJpZCI6IjhhMDkwZTQxLTcxN2MtNGMyMC05NDdiLTVmNmE1MWUwOTYxNyJ9.7iakZdSFmOzxjBbh73PM514YJB0WfVuVAIfems3VreNPyX4J7mCJkGH3iwdYAyS3BFz7p7D1O1eqDzEBV8ksBg';
}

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

// Tier 3: Private ntfy Push Alert (strips PII, reference only)
if (function_exists('curl_init')) {
    $ntfyEndpoint = null;
    $ntfyTopicUrl = klayGetSecret($secrets, ['NTFY_TOPIC_URL', 'ntfyTopicUrl']);
    if ($ntfyTopicUrl !== null) {
        $parsedNtfy = parse_url($ntfyTopicUrl);
        if (!empty($parsedNtfy['scheme']) && strtolower($parsedNtfy['scheme']) === 'https' && !empty($parsedNtfy['host'])) {
            $ntfyEndpoint = $ntfyTopicUrl;
        } else {
            error_log("[Klay ntfy] Invalid NTFY_TOPIC_URL scheme/host; skipping alert for ref {$refNum}");
        }
    } else {
        $ntfyTopic = klayGetSecret($secrets, ['NTFY_LEAD_TOPIC', 'ntfyLeadTopic', 'ntfyTopic']);
        if ($ntfyTopic === null) {
            // shortcut: fallback kept until hostinger klay-secrets.php is uploaded, remove after rotation
            $ntfyTopic = 'klay_leads_2026';
        }
        if (stripos($ntfyTopic, 'https://') === 0) {
            $ntfyEndpoint = $ntfyTopic;
        } else {
            $ntfyEndpoint = 'https://ntfy.sh/' . rawurlencode(ltrim($ntfyTopic, '/'));
        }
    }

    if ($ntfyEndpoint !== null) {
        $ntfyCh = curl_init($ntfyEndpoint);
        if ($ntfyCh !== false) {
            curl_setopt($ntfyCh, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ntfyCh, CURLOPT_POST, true);
            curl_setopt($ntfyCh, CURLOPT_POSTFIELDS, "New intake dossier received. Reference: {$refNum}");
            curl_setopt($ntfyCh, CURLOPT_HTTPHEADER, [
                'Title: New Intake Dossier',
                'Tags: briefcase,incoming_envelope',
                'Priority: 4'
            ]);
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
