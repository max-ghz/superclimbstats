<?php
// Router for the PHP development server: php -S localhost:8000 router.php
// Only allowlisted files are served, because the server ignores .htaccess.
if (PHP_SAPI !== 'cli-server') {
    http_response_code(404);
    exit;
}

header_remove('X-Powered-By');

const MIME_TYPES = [
    'html'        => 'text/html; charset=utf-8',
    'css'         => 'text/css; charset=utf-8',
    'js'          => 'text/javascript; charset=utf-8',
    'webmanifest' => 'application/manifest+json',
    'png'         => 'image/png',
    'gif'         => 'image/gif',
    'jpg'         => 'image/jpeg',
    'svg'         => 'image/svg+xml',
    'ico'         => 'image/x-icon',
    'woff2'       => 'font/woff2',
];

$path = rawurldecode((string)parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
if ($path === '/') $path = '/index.html';

// Plain names only: no hidden files, "..", backslashes or NTFS streams
$valid = preg_match('#^(/[A-Za-z0-9_-][A-Za-z0-9._-]*)+$#D', $path) && is_file(__DIR__ . $path);
$ext   = pathinfo($path, PATHINFO_EXTENSION);

if ($valid && preg_match('#^/api/(?!core/(bootstrap|cache|config|db)\.php)[a-z]+/\w+\.php$#Di', $path)) {
    require __DIR__ . $path;
    return;
}

if (!$valid || !isset(MIME_TYPES[$ext])) {
    http_response_code(404);
    header('Content-Type: text/plain');
    echo 'Not Found';
    return;
}

header('Content-Type: ' . MIME_TYPES[$ext]);
header("Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');
readfile(__DIR__ . $path);
