<?php
require_once __DIR__ . '/../core/db.php';
require_once __DIR__ . '/../core/cache.php';
require_once __DIR__ . '/../core/queries.php';

header('Content-Type: application/json');

$page     = pageParam();
$serverId = serverParam();
$search   = trim(stringParam('search'));
$sort     = sortParam();

$key = cacheKey('allPlayers', ['page' => $page, 'server' => $serverId, 'search' => $search, 'sort' => $sort]);
serveCached($key);

$db      = getDbConnection();
$perPage = 50;

$response = [
    'data'       => fetchPlayers($db, $serverId, $search, $sort, $perPage, ($page - 1) * $perPage),
    'pagination' => paginationInfo($page, countPlayers($db, $serverId, $search), $perPage)
];

cacheSet($key, $response, 300);
echo json_encode($response);
