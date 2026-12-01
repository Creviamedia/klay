<?php
/**
 * Public Published Blogs Endpoint (PHP / LiteSpeed Hostinger)
 * Native endpoint at https://klayconsultants.com/api/blogs
 *
 * GET-only public read endpoint returning strictly status = 'published' rows from Turso.
 * Never exposes draft articles, admin credentials, or internal secrets.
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

$secrets = klayLoadSecrets();

// Security Headers & Safe CORS (no wildcard ACAO fallback)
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
}
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');
header('Vary: Origin');
header('Cache-Control: no-cache, must-revalidate');
header('Content-Type: application/json; charset=utf-8');

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

// Handle CORS Preflight
if ($method === 'OPTIONS') {
    if ($origin !== '' && !$isAllowedOrigin) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Origin not allowed']);
        exit;
    }
    http_response_code(204);
    exit;
}

// Only GET allowed
if ($method !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method Not Allowed']);
    exit;
}

// Turso Cloud LibSQL Configuration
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

$slugFilter = isset($_GET['slug']) ? trim((string)$_GET['slug']) : '';
$columns = 'id, slug, title, pillar, reading_time, excerpt, cover_image, content, status, date, sanity_id, created_at, updated_at';

if ($slugFilter !== '') {
    $sql = "SELECT {$columns} FROM blogs WHERE status = 'published' AND slug = ? ORDER BY date DESC, created_at DESC LIMIT 1";
    $stmtArgs = [['type' => 'text', 'value' => $slugFilter]];
} else {
    $sql = "SELECT {$columns} FROM blogs WHERE status = 'published' ORDER BY date DESC, created_at DESC";
    $stmtArgs = [];
}

$payload = json_encode([
    'requests' => [
        [
            'type' => 'execute',
            'stmt' => [
                'sql' => $sql,
                'args' => $stmtArgs
            ]
        ],
        ['type' => 'close']
    ]
]);

if (!function_exists('curl_init')) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'Service unavailable']);
    exit;
}

$ch = curl_init($tursoUrl);
if ($ch === false) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'Database connection failed']);
    exit;
}

curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $tursoToken,
    'Content-Type: application/json'
]);
curl_setopt($ch, CURLOPT_TIMEOUT, 8);

$response = curl_exec($ch);
$curlErrno = curl_errno($ch);
$curlErr = $curlErrno ? curl_error($ch) : '';
$httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($curlErrno !== 0 || $httpCode !== 200 || !$response) {
    error_log("[Klay Public Blogs] Turso fetch failed (errno={$curlErrno}, http={$httpCode}, err={$curlErr})");
    http_response_code(502);
    echo json_encode(['ok' => false, 'error' => 'Failed to load published articles']);
    exit;
}

$json = json_decode($response, true);
$firstResult = $json['results'][0] ?? null;
if (!$firstResult || ($firstResult['type'] ?? '') !== 'ok') {
    error_log('[Klay Public Blogs] Turso pipeline returned non-ok response');
    http_response_code(502);
    echo json_encode(['ok' => false, 'error' => 'Failed to load published articles']);
    exit;
}

$execResult = $firstResult['response']['result'] ?? [];
$cols = $execResult['cols'] ?? [];
$rows = $execResult['rows'] ?? [];

$blogs = [];
foreach ($rows as $row) {
    $item = [];
    foreach ($cols as $idx => $col) {
        $name = $col['name'];
        $cell = $row[$idx] ?? null;
        if (!$cell || ($cell['type'] ?? '') === 'null') {
            $item[$name] = null;
        } elseif ($cell['type'] === 'integer') {
            $item[$name] = (int)$cell['value'];
        } else {
            $item[$name] = $cell['value'];
        }
    }
    if (($item['status'] ?? '') === 'published') {
        $blogs[] = $item;
    }
}

http_response_code(200);
echo json_encode(['ok' => true, 'blogs' => $blogs]);
exit;
