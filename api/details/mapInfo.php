<?php

require_once __DIR__ . '/../core/db.php';
require_once __DIR__ . '/../core/cache.php';
require_once __DIR__ . '/../core/queries.php';

header('Content-Type: application/json');

$map      = stringParam('map');
$page     = pageParam();
$serverId = serverParam();

$isSpecificServer = $serverId !== 'all' && is_numeric($serverId);

$key    = cacheKey('mapInfo', ['map' => $map, 'page' => $page, 'server' => $serverId]);
serveCached($key);

$db = getDbConnection();

$limit  = 25;
$offset = ($page - 1) * $limit;

$serverWhere = $isSpecificServer ? "AND server_id = ?" : "";

$countSql = "SELECT COUNT(*) as total FROM stats WHERE map_name = ? $serverWhere";
$stmt = $db->prepare($countSql);
$stmt->bindValue(1, $map, SQLITE3_TEXT);
if ($isSpecificServer) {
    $stmt->bindValue(2, intval($serverId), SQLITE3_INTEGER);
}

$countResult = $stmt->execute();
$totalRow    = $countResult->fetchArray(SQLITE3_ASSOC);
$total       = $totalRow['total'] ?? 0;

$serverJoinWhere = $isSpecificServer ? "AND s.server_id = ?" : "";

$sql = "
SELECT
    s.record_time,
    s.record_date,
    s.position,
    s.team,
    s.status,
    s.server_id,
    u.username,
    sv.server
FROM stats s
LEFT JOIN users u ON u.id = s.user_id
LEFT JOIN servers sv ON sv.id = s.server_id
WHERE s.map_name = ? $serverJoinWhere
ORDER BY s.record_time ASC, s.record_date ASC, s.id ASC
LIMIT ? OFFSET ?
";

$stmt = $db->prepare($sql);
$idx = 1;
$stmt->bindValue($idx++, $map, SQLITE3_TEXT);
if ($isSpecificServer) {
    $stmt->bindValue($idx++, intval($serverId), SQLITE3_INTEGER);
}
$stmt->bindValue($idx++, $limit,  SQLITE3_INTEGER);
$stmt->bindValue($idx,   $offset, SQLITE3_INTEGER);

$result = $stmt->execute();

$data = withStatusLabels(fetchAll($result));

$response = [
    'data' => $data,
    'pagination' => paginationInfo($page, $total, $limit)
];

cacheSet($key, $response, 300);
echo json_encode($response);