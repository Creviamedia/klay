<?php
/**
 * Read-only MCP JSON-RPC 2.0 endpoint for Klay Consultants (SEP-1649 target).
 * Route: https://klayconsultants.com/api/mcp
 */

ini_set('display_errors', '0');
error_reporting(0);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Session-Id');
header('Cache-Control: no-cache, no-store, must-revalidate');

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$serverInfo = [
    'name' => 'klay-consultants-mcp',
    'version' => '1.0.0',
];

$tools = [
    [
        'name' => 'get_company_info',
        'description' => 'Retrieve Klay Consultants corporate address, UAE telephone, email, hours, and core advisory jurisdictions.',
        'inputSchema' => ['type' => 'object', 'properties' => new stdClass(), 'additionalProperties' => false],
    ],
    [
        'name' => 'list_services',
        'description' => 'List Klay Consultants UAE business setup, Mainland, Free Zone, Offshore, Golden Visa, and banking service URLs.',
        'inputSchema' => ['type' => 'object', 'properties' => new stdClass(), 'additionalProperties' => false],
    ],
];

if ($method === 'GET') {
    http_response_code(200);
    echo json_encode([
        'name' => $serverInfo['name'],
        'version' => $serverInfo['version'],
        'protocolVersion' => '2025-03-26',
        'capabilities' => ['tools' => new stdClass(), 'resources' => new stdClass()],
        'tools' => $tools,
    ], JSON_UNESCAPED_SLASHES);
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method Not Allowed']);
    exit;
}

$req = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($req) || empty($req['method'])) {
    http_response_code(400);
    echo json_encode(['jsonrpc' => '2.0', 'id' => null, 'error' => ['code' => -32600, 'message' => 'Invalid Request']]);
    exit;
}

$id = $req['id'] ?? null;
$rpcMethod = (string)$req['method'];
$params = is_array($req['params'] ?? null) ? $req['params'] : [];

$reply = function ($result) use ($id) {
    http_response_code(200);
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'result' => $result], JSON_UNESCAPED_SLASHES);
    exit;
};

if ($rpcMethod === 'initialize') {
    $reply([
        'protocolVersion' => '2025-03-26',
        'serverInfo' => $serverInfo,
        'capabilities' => ['tools' => new stdClass(), 'resources' => new stdClass()],
    ]);
}

if ($rpcMethod === 'ping') {
    $reply(new stdClass());
}

if ($rpcMethod === 'tools/list') {
    $reply(['tools' => $tools]);
}

if ($rpcMethod === 'resources/list') {
    $reply([
        'resources' => [[
            'uri' => 'https://klayconsultants.com/llms.txt',
            'name' => 'Klay Consultants llms.txt Directory',
            'mimeType' => 'text/plain',
        ]],
    ]);
}

if ($rpcMethod === 'tools/call') {
    $toolName = (string)($params['name'] ?? '');
    if ($toolName === 'get_company_info') {
        $payload = [
            'name' => 'Klay Consultants',
            'telephone' => '+971 56 229 2260',
            'email' => 'info@klayconsultants.com',
            'address' => 'THE EXCHANGE TOWER - Office No.2522, Business Bay, Dubai, United Arab Emirates',
            'website' => 'https://klayconsultants.com',
            'jurisdictions' => ['Dubai Mainland (DET)', 'Meydan Free Zone', 'IFZA Dubai', 'DMCC', 'DIFC', 'RAK ICC Offshore'],
        ];
        $reply(['content' => [['type' => 'text', 'text' => json_encode($payload, JSON_UNESCAPED_SLASHES)]]]);
    }
    if ($toolName === 'list_services') {
        $payload = [
            'pages' => [
                'https://klayconsultants.com/services/',
                'https://klayconsultants.com/services/mainland-company-setup/',
                'https://klayconsultants.com/services/free-zone-company-setup/',
                'https://klayconsultants.com/services/offshore-company-setup/',
                'https://klayconsultants.com/services/corporate-bank-account/',
                'https://klayconsultants.com/cost-calculator/',
                'https://klayconsultants.com/golden-visa/',
                'https://klayconsultants.com/contact-us/',
            ],
        ];
        $reply(['content' => [['type' => 'text', 'text' => json_encode($payload, JSON_UNESCAPED_SLASHES)]]]);
    }
    http_response_code(200);
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => -32601, 'message' => 'Unknown tool']]);
    exit;
}

http_response_code(200);
echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => -32601, 'message' => 'Method not found']]);
