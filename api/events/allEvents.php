<?php
require_once __DIR__ . '/../core/db.php';
require_once __DIR__ . '/../core/cache.php';

header('Content-Type: application/json');

$page     = pageParam();
$serverId = serverParam();
$search   = trim(stringParam('search'));

$key    = cacheKey('allEvents', ['page' => $page, 'server' => $serverId, 'search' => $search]);
serveCached($key);

$db      = getDbConnection();
$perPage = 50;
$offset  = ($page - 1) * $perPage;

// medal_events is filled by scripts/recount.py, server_id = 0 is the ranking of all servers combined
$where  = "e.server_id = ?";
$params = [$serverId === 'all' ? 0 : (int)$serverId];
$types  = [SQLITE3_INTEGER];

if ($search !== '') {
    $where .= " AND (u.username LIKE ? ESCAPE '\\' OR e.map_name LIKE ? ESCAPE '\\')";
    $like   = '%' . escapeLike($search) . '%';
    array_push($params, $like, $like);
    array_push($types, SQLITE3_TEXT, SQLITE3_TEXT);
}

$countSql     = "SELECT COUNT(*) AS total FROM medal_events e LEFT JOIN users u ON u.id = e.user_id WHERE $where";
$totalRecords = executePrepared($db, $countSql, $params, $types)->fetchArray(SQLITE3_ASSOC)['total'];

$sql = "
SELECT
    e.map_name,
    e.medal,
    e.gained,
    e.event_date,
    u.username
FROM (
    SELECT e.id
    FROM medal_events e
    LEFT JOIN users u ON u.id = e.user_id
    WHERE $where
    ORDER BY e.event_date DESC, e.id DESC
    LIMIT ? OFFSET ?
) page
JOIN medal_events e ON e.id = page.id
LEFT JOIN users u ON u.id = e.user_id
ORDER BY e.event_date DESC, e.id DESC
";

$data = fetchAll(executePrepared(
    $db,
    $sql,
    [...$params, $perPage, $offset],
    [...$types, SQLITE3_INTEGER, SQLITE3_INTEGER]
));

$response = [
    'data'       => $data,
    'pagination' => paginationInfo($page, $totalRecords, $perPage)
];

cacheSet($key, $response, 300);
echo json_encode($response);
