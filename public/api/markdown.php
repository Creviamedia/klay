<?php
/**
 * Agent Content Negotiation: serves crisp Markdown when Accept: text/markdown is requested.
 */

ini_set('display_errors', '0');
error_reporting(0);

$docRoot = dirname(__DIR__);
$rawPath = (string)($_GET['path'] ?? parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/');
$cleanPath = '/' . ltrim(rawurldecode($rawPath), '/');

if (strpos($cleanPath, "\0") !== false || preg_match('#(^|/)\.\.(?:/|$)#', $cleanPath)) {
    http_response_code(400);
    header('Content-Type: text/markdown; charset=utf-8');
    echo "# Bad Request\n";
    exit;
}

$trimmed = trim($cleanPath, '/');
$candidates = $trimmed === ''
    ? [$docRoot . '/index.html']
    : [
        $docRoot . '/' . $trimmed . '/index.html',
        $docRoot . '/' . $trimmed,
    ];

$htmlFile = null;
foreach ($candidates as $candidate) {
    $real = realpath($candidate);
    if ($real && is_file($real) && strpos($real, realpath($docRoot) . DIRECTORY_SEPARATOR) === 0 && substr($real, -5) === '.html') {
        $htmlFile = $real;
        break;
    }
}

if (!$htmlFile) {
    http_response_code(404);
    header('Content-Type: text/markdown; charset=utf-8');
    header('Vary: Accept');
    echo "# Page Not Found\n\nRequested resource does not exist on Klay Consultants.\n";
    exit;
}

$html = (string)file_get_contents($htmlFile);

function domNodeToMarkdown(DOMNode $node): string {
    if ($node instanceof DOMText) {
        return preg_replace('/\s+/u', ' ', $node->wholeText);
    }
    if (!($node instanceof DOMElement)) {
        return '';
    }
    $tag = strtolower($node->tagName);
    if (in_array($tag, ['script', 'style', 'noscript', 'svg', 'template'], true)) {
        return '';
    }

    $inner = '';
    foreach ($node->childNodes as $child) {
        $inner .= domNodeToMarkdown($child);
    }
    $text = trim(preg_replace('/[ \t]+/u', ' ', $inner));
    if ($text === '' && $tag !== 'br' && $tag !== 'hr') {
        return '';
    }

    switch ($tag) {
        case 'h1': return "\n\n# {$text}\n\n";
        case 'h2': return "\n\n## {$text}\n\n";
        case 'h3': return "\n\n### {$text}\n\n";
        case 'h4': return "\n\n#### {$text}\n\n";
        case 'h5':
        case 'h6': return "\n\n##### {$text}\n\n";
        case 'p':
        case 'blockquote': return "\n\n{$text}\n\n";
        case 'li': return "\n- {$text}";
        case 'ul':
        case 'ol': return "\n" . trim($inner) . "\n\n";
        case 'br': return "\n";
        case 'a':
            $href = trim($node->getAttribute('href'));
            if ($href && strpos($href, 'javascript:') !== 0) {
                return "[{$text}]({$href})";
            }
            return $text;
        default:
            return in_array($tag, ['section', 'article', 'div', 'header', 'tr'], true) ? "\n{$inner}\n" : $inner;
    }
}

$title = 'Klay Consultants';
$description = '';
$canonical = '';

$dom = new DOMDocument();
libxml_use_internal_errors(true);
$dom->loadHTML('<?xml encoding="utf-8" ?>' . $html);
libxml_clear_errors();

$xpath = new DOMXPath($dom);
$titleNode = $xpath->query('//title')->item(0);
if ($titleNode) $title = trim($titleNode->textContent);

$descNode = $xpath->query('//meta[@name="description"]/@content')->item(0);
if ($descNode) $description = trim($descNode->nodeValue);

$canonNode = $xpath->query('//link[@rel="canonical"]/@href')->item(0);
if ($canonNode) $canonical = trim($canonNode->nodeValue);

$mainNode = $xpath->query('//main')->item(0) ?: $xpath->query('//body')->item(0);
$bodyMd = $mainNode ? domNodeToMarkdown($mainNode) : '';
$bodyMd = trim((string)preg_replace("/\n{3,}/", "\n\n", $bodyMd));

$out = "---\n";
$out .= 'title: "' . str_replace('"', '\"', $title) . "\"\n";
if ($canonical) $out .= 'url: "' . str_replace('"', '\"', $canonical) . "\"\n";
if ($description) $out .= 'description: "' . str_replace('"', '\"', $description) . "\"\n";
$out .= "---\n\n" . $bodyMd . "\n";

http_response_code(200);
header('Content-Type: text/markdown; charset=utf-8');
header('Vary: Accept');
header('Cache-Control: public, max-age=3600');
echo $out;
