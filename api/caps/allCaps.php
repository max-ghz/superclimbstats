<?php
require_once __DIR__ . '/../core/db.php';
require_once __DIR__ . '/../core/cache.php';
require_once __DIR__ . '/../core/queries.php';

header('Content-Type: application/json');

$page = pageParam();
$serverId = serverParam();
$search = trim(stringParam('search'));

$key = cacheKey('allCaps', ['page' => $page, 'server' => $serverId, 'search' => $search]);
serveCached($key);

$db = getDbConnection();
$perPage = 50;
$offset = ($page - 1) * $perPage;

$conditions = [];
$params = [];
$types = [];

if ($serverId !== 'all' && is_numeric($serverId)) {
    $conditions[] = "s.server_id = ?";
    $params[] = intval($serverId);
    $types[] = SQLITE3_INTEGER;
}
if ($search !== '') {
    $conditions[] = "(u.username LIKE ? ESCAPE '\\' OR s.map_name LIKE ? ESCAPE '\\')";
    $like = '%' . escapeLike($search) . '%';
    $params[] = $like;
    $params[] = $like;
    $types[] = SQLITE3_TEXT;
    $types[] = SQLITE3_TEXT;
}
$whereClause = count($conditions) ? " WHERE " . implode(" AND ", $conditions) : "";

$countSql = "SELECT COUNT(*) as total FROM stats s LEFT JOIN users u ON u.id = s.user_id" . $whereClause;
$countResult  = executePrepared($db, $countSql, $params, $types);
$countRow     = $countResult->fetchArray(SQLITE3_ASSOC);
$totalRecords = $countRow['total'];

$allParams = array_merge($params, [$perPage, $offset]);
$allTypes  = array_merge($types,  [SQLITE3_INTEGER, SQLITE3_INTEGER]);

// Pick the page by id first, so skipped rows are never fully read
$sql = CAPS_SELECT . "
FROM (
    SELECT s.id
    FROM stats s
    LEFT JOIN users u ON u.id = s.user_id
    " . $whereClause . "
    ORDER BY s.record_date DESC, s.id DESC
    LIMIT ? OFFSET ?
) page
JOIN stats s ON s.id = page.id
" . CAPS_JOINS . "
ORDER BY s.record_date DESC, s.id DESC
";

$result = executePrepared($db, $sql, $allParams, $allTypes);

$data = withStatusLabels(fetchAll($result));

$response = [
    'data' => $data,
    'pagination' => paginationInfo($page, $totalRecords, $perPage)
];

cacheSet($key, $response, 300);
echo json_encode($response);
