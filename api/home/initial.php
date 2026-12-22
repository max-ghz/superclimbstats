<?php
require_once __DIR__ . '/../core/db.php';
require_once __DIR__ . '/../core/cache.php';
require_once __DIR__ . '/../core/queries.php';

header('Content-Type: application/json');

$serverId = serverParam();

$key = cacheKey('initial', ['server' => $serverId]);
serveCached($key);

$data = fetchHomeCaps(getDbConnection(), $serverId, newestFirst: false);

cacheSet($key, $data, 60);
echo json_encode($data);
