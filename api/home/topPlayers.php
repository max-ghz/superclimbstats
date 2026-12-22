<?php
require_once __DIR__ . '/../core/db.php';
require_once __DIR__ . '/../core/cache.php';
require_once __DIR__ . '/../core/queries.php';

header('Content-Type: application/json');

$serverId = serverParam();
$search   = trim(stringParam('search'));
$sort     = sortParam();

$key = cacheKey('topPlayers', ['server' => $serverId, 'search' => $search, 'sort' => $sort]);
serveCached($key);

$data = fetchPlayers(getDbConnection(), $serverId, $search, $sort, 10);

cacheSet($key, $data, 300);
echo json_encode($data);
