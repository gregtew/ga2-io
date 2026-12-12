<?php
/**
 * ga2.io search: GET /search/?q=...
 *
 * Reads the index the build writes to search/index.json (every page as plain
 * text), scores each page against the query, and prints an HTML results page
 * inside the shell the build writes to search/template/index.html.
 *
 * No database, no state, no JavaScript. The query is length-capped, every
 * value printed is HTML-escaped, and nothing from the request is ever used in
 * a file path, a regex without preg_quote, or a shell.
 */

declare(strict_types=1);

const MAX_QUERY = 100;   // characters
const MAX_TERMS = 8;
const MAX_RESULTS = 20;
const EXCERPT = 160;     // characters

header('Content-Type: text/html; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=300');
// Apache adds the site-wide headers from .htaccess; this keeps the page
// locked down when served any other way (e.g. `php -S` in CI).
header("Content-Security-Policy: default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET' && ($_SERVER['REQUEST_METHOD'] ?? '') !== 'HEAD') {
    http_response_code(405);
    header('Allow: GET, HEAD');
    exit;
}

function h(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
}

// UTF-8 helpers. They use mbstring when it is loaded (DreamHost has it) and
// fall back to PCRE otherwise, e.g. a fresh Windows PHP with no php.ini.
define('HAS_MB', \function_exists('mb_strtolower'));

function lower(string $s): string
{
    return HAS_MB ? mb_strtolower($s, 'UTF-8') : strtolower($s);
}

function u_valid(string $s): bool
{
    return HAS_MB ? mb_check_encoding($s, 'UTF-8') : preg_match('//u', $s) === 1;
}

/** @return string[] the characters of $s */
function u_chars(string $s): array
{
    return preg_split('//u', $s, -1, PREG_SPLIT_NO_EMPTY) ?: [];
}

function u_len(string $s): int
{
    return HAS_MB ? mb_strlen($s, 'UTF-8') : count(u_chars($s));
}

function u_sub(string $s, int $start, int $length): string
{
    return HAS_MB ? mb_substr($s, $start, $length, 'UTF-8')
        : implode('', array_slice(u_chars($s), $start, $length));
}

/** Character offset of $needle in $hay, or null. */
function u_pos(string $hay, string $needle): ?int
{
    if (HAS_MB) {
        $p = mb_strpos($hay, $needle, 0, 'UTF-8');
        return $p === false ? null : $p;
    }
    $p = strpos($hay, $needle);
    return $p === false ? null : u_len(substr($hay, 0, $p));
}

/** Wrap each term in <mark>, escaping everything else. */
function highlight(string $text, array $terms): string
{
    if (!$terms) {
        return h($text);
    }
    $pattern = '/(' . implode('|', array_map(fn ($t) => preg_quote($t, '/'), $terms)) . ')/iu';
    $parts = preg_split($pattern, $text, -1, PREG_SPLIT_DELIM_CAPTURE);
    if ($parts === false) {
        return h($text);
    }
    $out = '';
    foreach ($parts as $i => $part) {
        $out .= $i % 2 === 1 ? '<mark>' . h($part) . '</mark>' : h($part);
    }
    return $out;
}

/** A window of text around the first term found, or the start of the text. */
function excerpt(string $text, array $terms): string
{
    $hay = lower($text);
    $at = null;
    foreach ($terms as $t) {
        $p = u_pos($hay, $t);
        if ($p !== null && ($at === null || $p < $at)) {
            $at = $p;
        }
    }
    $start = $at === null ? 0 : max(0, $at - intdiv(EXCERPT, 3));
    $snippet = u_sub($text, $start, EXCERPT);
    return ($start > 0 ? '…' : '') . $snippet . ($start + EXCERPT < u_len($text) ? '…' : '');
}

// --- Query -----------------------------------------------------------------
$raw = $_GET['q'] ?? '';
$query = is_string($raw) ? $raw : '';
if (!u_valid($query)) {
    $query = '';
}
$query = trim(preg_replace('/\s+/u', ' ', $query) ?? '');
$query = u_sub($query, 0, MAX_QUERY);

$terms = [];
foreach (explode(' ', lower($query)) as $t) {
    $t = trim($t, "\"'.,;:!?()[]{}");
    if (u_len($t) >= 2 && !in_array($t, $terms, true)) {
        $terms[] = $t;
    }
}
$terms = array_slice($terms, 0, MAX_TERMS);

// --- Search ----------------------------------------------------------------
$index = json_decode((string) @file_get_contents(__DIR__ . '/index.json'), true);
$results = [];
if (is_array($index) && $terms) {
    foreach ($index as $doc) {
        $title = lower((string) ($doc['title'] ?? ''));
        $desc = lower((string) ($doc['description'] ?? ''));
        $body = lower((string) ($doc['text'] ?? ''));
        $score = 0;
        foreach ($terms as $t) {
            $inTitle = substr_count($title, $t);
            $inDesc = substr_count($desc, $t);
            $inBody = substr_count($body, $t);
            if ($inTitle + $inDesc + $inBody === 0) {
                continue 2; // every term must match somewhere
            }
            $score += $inTitle * 10 + $inDesc * 4 + min($inBody, 10);
        }
        $results[] = ['score' => $score, 'doc' => $doc];
    }
    usort($results, fn ($a, $b) => $b['score'] <=> $a['score']
        ?: strcmp((string) $b['doc']['date'], (string) $a['doc']['date']));
}
$total = count($results);
$results = array_slice($results, 0, MAX_RESULTS);

// --- Render ----------------------------------------------------------------
if (!is_array($index)) {
    http_response_code(503);
    $body = '<p class="search-status" role="status">Search is unavailable right now. Try the <a href="/archive/">archive</a>.</p>';
} elseif ($query === '') {
    $body = '<p class="search-status">Type a word or two above, or browse the <a href="/archive/">archive</a>.</p>';
} elseif (!$terms) {
    $body = '<p class="search-status" role="status">Use words of two letters or more.</p>';
} else {
    $label = $total === 1 ? '1 result' : $total . ' results';
    $body = '<p class="search-status" role="status">' . h($label) . ' for “' . h($query) . '”.</p>';
    if ($total === 0) {
        $body .= '<p>Nothing matched. Try fewer words, or browse the <a href="/archive/">archive</a>.</p>';
    } else {
        $body .= '<ol class="search-results">';
        foreach ($results as $r) {
            $d = $r['doc'];
            $url = (string) ($d['url'] ?? '/');
            if (!str_starts_with($url, '/') || str_starts_with($url, '//')) {
                continue; // only same-site links
            }
            $meta = h((string) ($d['kind'] ?? '')) . ((string) ($d['date'] ?? '') !== '' ? ' · ' . h((string) $d['date']) : '');
            $text = (string) ($d['text'] ?? '') ?: (string) ($d['description'] ?? '');
            $body .= '<li><p class="meta">' . $meta . '</p>'
                . '<a href="' . h($url) . '">' . highlight((string) ($d['title'] ?? $url), $terms) . '</a>'
                . '<p class="excerpt">' . highlight(excerpt($text, $terms), $terms) . '</p></li>';
        }
        $body .= '</ol>';
    }
}

$template = @file_get_contents(__DIR__ . '/template/index.html');
if ($template === false) {
    http_response_code(503);
    echo '<!doctype html><title>Search unavailable</title><p>Search is unavailable. <a href="/archive/">Browse the archive</a>.</p>';
    exit;
}
// Markers are replaced once each, with already-escaped HTML.
echo strtr($template, [
    '%%QUERY%%' => h($query),
    '<!--%%RESULTS%%-->' => $body,
]);
