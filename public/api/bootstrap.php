<?php
/**
 * Shared Bootstrap for Klay Consultants Hostinger PHP APIs
 *
 * Centralizes external secrets loading, Turso URL normalization,
 * strict REMOTE_ADDR client IP resolution, and CORS origin policy.
 * Direct HTTP access is rejected with HTTP 403.
 */

if (isset($_SERVER['SCRIPT_FILENAME']) && basename(__FILE__) === basename((string)$_SERVER['SCRIPT_FILENAME'])) {
    http_response_code(403);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Forbidden']);
    exit;
}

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

/**
 * Retrieve a secret value from loaded secrets array, constants, getenv(), or $_ENV.
 */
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

/**
 * Normalize Turso libsql:// or https:// URL to the HTTP v2 pipeline endpoint.
 */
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

/**
 * Resolve Turso pipeline URL and auth token from external secrets/env with temporary fallback.
 */
function klayGetTursoConfig($secrets) {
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

    return ['url' => $tursoUrl, 'token' => $tursoToken];
}

/**
 * Strictly resolve client IP from REMOTE_ADDR; never trust spoofable forwarded headers.
 */
function klayResolveClientIp() {
    $remoteAddr = trim((string)($_SERVER['REMOTE_ADDR'] ?? ''));
    if ($remoteAddr !== '' && filter_var($remoteAddr, FILTER_VALIDATE_IP)) {
        return $remoteAddr;
    }
    return '127.0.0.1';
}

/**
 * Build approved CORS origin allowlist.
 */
function klayGetAllowedOrigins($secrets) {
    $allowedOrigins = [
        'https://klayconsultants.com',
        'https://www.klayconsultants.com',
        'https://uat.klayconsultants.com',
        'https://staging.klayconsultants.com',
        'https://klay-consulting-staging.netlify.app',
        'http://localhost:5173',
        'http://localhost:3000',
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
    return $allowedOrigins;
}

/**
 * Enforce CORS policy without wildcard Access-Control-Allow-Origin fallback.
 * Handles OPTIONS preflight requests directly (403 on untrusted origin, 204 otherwise).
 */
function klayApplyCors($secrets, $allowMethods, $allowHeaders, $allowCredentials = false, $errorKey = 'ok', $extraHeaders = []) {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowedOrigins = klayGetAllowedOrigins($secrets);
    $isAllowedOrigin = $origin !== '' && in_array($origin, $allowedOrigins, true);

    if ($isAllowedOrigin) {
        header("Access-Control-Allow-Origin: {$origin}");
        if ($allowCredentials) {
            header('Access-Control-Allow-Credentials: true');
        }
    }

    header("Access-Control-Allow-Methods: {$allowMethods}");
    header("Access-Control-Allow-Headers: {$allowHeaders}");
    header('Vary: Origin');
    foreach ($extraHeaders as $headerLine) {
        header($headerLine);
    }
    header('Content-Type: application/json; charset=utf-8');

    if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        if ($origin !== '' && !$isAllowedOrigin) {
            http_response_code(403);
            echo json_encode([$errorKey => false, 'error' => 'Origin not allowed']);
            exit;
        }
        http_response_code(204);
        exit;
    }
}
