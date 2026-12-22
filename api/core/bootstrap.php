<?php
// Errors go to the server log only: messages contain file paths and SQL
error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

header_remove('X-Powered-By');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");

set_exception_handler(function (Throwable $e): void {
    error_log((string)$e);
    jsonError(500, 'Internal server error');
});

function jsonError(int $status, string $message): never {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode(['error' => $message]);
    exit;
}

/** Reads a text parameter. Rejects arrays (?x[]=1), invalid UTF-8 and oversized values. */
function stringParam(string $name, string $default = ''): string {
    $value = $_GET[$name] ?? $default;
    if (!is_string($value) || strlen($value) > 255 || !preg_match('//u', $value)) {
        jsonError(400, "Invalid parameter: $name");
    }
    return $value;
}

function pageParam(): int {
    // The upper bound keeps the SQL offset within integer range
    return filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT, [
        'options' => ['default' => 1, 'min_range' => 1, 'max_range' => 1000000]
    ]);
}

/** Returns 'all' or a normalized numeric id, so equal requests share one cache entry. */
function serverParam(): string {
    $id = filter_var($_GET['server'] ?? 'all', FILTER_VALIDATE_INT, ['options' => ['min_range' => 0]]);
    return $id === false ? 'all' : (string)$id;
}

function sortParam(): string {
    $sort = $_GET['sort'] ?? 'gold';
    return in_array($sort, ['gold', 'total_caps', 'unique_caps'], true) ? $sort : 'gold';
}
