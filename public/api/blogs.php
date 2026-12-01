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

require_once __DIR__ . '/bootstrap.php';

$secrets = klayLoadSecrets();
klayApplyCors(
    $secrets,
    'GET, OPTIONS',
    'Content-Type, Accept',
    false,
    'ok',
    ['Cache-Control: no-cache, must-revalidate']
);

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

// Only GET allowed
if ($method !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method Not Allowed']);
    exit;
}

// Turso Cloud LibSQL Configuration
$tursoCfg = klayGetTursoConfig($secrets);
$tursoUrl = $tursoCfg['url'];
$tursoToken = $tursoCfg['token'];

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
