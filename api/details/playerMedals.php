<?php
require_once __DIR__ . '/../core/db.php';
require_once __DIR__ . '/../core/cache.php';

header('Content-Type: application/json');

const MEDALS = ['gold' => 1, 'silver' => 2, 'bronze' => 3];

$username = trim(stringParam('username'));
$page     = pageParam();
$serverId = serverParam();
$medal    = MEDALS[stringParam('medal')] ?? 0; // 0 = all medals

if ($username === '') jsonError(400, 'Username parameter is required');

$key    = cacheKey('playerMedals', ['username' => $username, 'page' => $page, 'server' => $serverId, 'medal' => $medal]);
serveCached($key);

$db = getDbConnection();

$player = executePrepared($db, "SELECT id, username FROM users WHERE username = ?", [$username])->fetchArray(SQLITE3_ASSOC);
if (!$player) jsonError(404, 'Player not found');

$perPage = 50;
$offset  = ($page - 1) * $perPage;

// medals is filled by scripts/recount.py, server_id = 0 is the ranking of all servers combined
$scope = [$player['id'], $serverId === 'all' ? 0 : (int)$serverId];
$ints  = [SQLITE3_INTEGER, SQLITE3_INTEGER];

$counts = executePrepared($db, "
    SELECT
        COUNT(*)                    AS total,
        COALESCE(SUM(medal = 1), 0) AS gold,
        COALESCE(SUM(medal = 2), 0) AS silver,
        COALESCE(SUM(medal = 3), 0) AS bronze
    FROM medals
    WHERE user_id = ? AND server_id = ?
", $scope, $ints)->fetchArray(SQLITE3_ASSOC);

$totalRecords = $medal === 0 ? $counts['total'] : $counts[array_search($medal, MEDALS, true)];
$medalFilter  = $medal === 0 ? '' : 'AND m.medal = ?';
$medalParam   = $medal === 0 ? [] : [$medal];

$sql = "
SELECT
    m.map_name,
    m.medal,
    s.record_time,
    s.record_date,
    s.server_id,
    sv.server
FROM medals m
JOIN stats s ON s.id = m.stats_id
LEFT JOIN servers sv ON sv.id = s.server_id
WHERE m.user_id = ? AND m.server_id = ? $medalFilter
ORDER BY m.medal ASC, s.record_date DESC, s.id DESC
LIMIT ? OFFSET ?
";

$params = [...$scope, ...$medalParam, $perPage, $offset];
$data   = fetchAll(executePrepared($db, $sql, $params, array_fill(0, count($params), SQLITE3_INTEGER)));

$response = [
    'player'     => $player['username'],
    'counts'     => $counts,
    'data'       => $data,
    'pagination' => paginationInfo($page, $totalRecords, $perPage)
];

cacheSet($key, $response, 300);
echo json_encode($response);
