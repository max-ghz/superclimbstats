<?php
// Queries and row formatting shared by several endpoints

const CAPS_SELECT = "
SELECT
    s.id,
    s.map_name,
    s.record_time,
    s.position,
    s.team,
    s.status,
    s.record_date,

    s.server_id,
    sv.server AS server,

    u.username
";

const CAPS_JOINS = "
LEFT JOIN users u ON u.id = s.user_id
LEFT JOIN servers sv ON sv.id = s.server_id
";

function withStatusLabels(array $rows): array {
    foreach ($rows as &$row) {
        $row['status'] = match ((int)$row['status']) {
            1 => "VALID",
            2 => "INVALID",
            default => "UNKNOWN"
        };
    }
    return $rows;
}

/** Returns the 10 oldest or newest caps. */
function fetchHomeCaps(SQLite3 $db, string $serverId, bool $newestFirst): array {
    $where = $serverId === 'all' ? '' : 'WHERE s.server_id = ?';
    $order = $newestFirst ? 'DESC' : 'ASC';
    $sql   = CAPS_SELECT . "FROM stats s" . CAPS_JOINS . "$where ORDER BY s.record_date $order, s.id $order LIMIT 10";

    $params = $serverId === 'all' ? [] : [(int)$serverId];
    return withStatusLabels(fetchAll(executePrepared($db, $sql, $params, [SQLITE3_INTEGER])));
}

/** Builds the WHERE clause shared by fetchPlayers and countPlayers. */
function playersFilter(string $serverId, string $search): array {
    $conditions = [];
    $params     = [];
    $types      = [];

    if ($search !== '') {
        $conditions[] = "u.username LIKE ? ESCAPE '\\'";
        $params[]     = '%' . escapeLike($search) . '%';
        $types[]      = SQLITE3_TEXT;
    }
    if ($serverId !== 'all') {
        $conditions[] = "sp.server_id = ?";
        $params[]     = (int)$serverId;
        $types[]      = SQLITE3_INTEGER;
    }

    return [$conditions ? "WHERE " . implode(" AND ", $conditions) : "", $params, $types];
}

function countPlayers(SQLite3 $db, string $serverId, string $search): int {
    [$where, $params, $types] = playersFilter($serverId, $search);

    $sql = "SELECT COUNT(DISTINCT u.id) AS total FROM users u JOIN server_profiles sp ON sp.user_id = u.id $where";
    return executePrepared($db, $sql, $params, $types)->fetchArray(SQLITE3_ASSOC)['total'];
}

function fetchPlayers(SQLite3 $db, string $serverId, string $search, string $sort, int $limit, int $offset = 0): array {
    [$where, $params, $types] = playersFilter($serverId, $search);

    $orderBy = match ($sort) {
        'total_caps'  => "total_caps DESC",
        'unique_caps' => "unique_caps DESC",
        default       => "gold DESC, silver DESC, bronze DESC"
    };

    if ($serverId === 'all') {
        // The server is shown only for players who played on a single one
        $sql = "
            SELECT
                u.username,
                u.gold_global          AS gold,
                u.silver_global        AS silver,
                u.bronze_global        AS bronze,
                u.total_caps_global    AS total_caps,
                u.unique_caps_global   AS unique_caps,
                MAX(sp.last_active_at) AS last_active_at,
                CASE WHEN COUNT(DISTINCT sp.server_id) = 1 THEN MIN(sp.server_id) ELSE NULL END AS server_id,
                CASE WHEN COUNT(DISTINCT sp.server_id) = 1 THEN MIN(sv.server)    ELSE NULL END AS server
            FROM users u
            JOIN server_profiles sp ON sp.user_id = u.id
            LEFT JOIN servers sv ON sv.id = sp.server_id
            $where
            GROUP BY u.id
            ORDER BY $orderBy, u.id ASC
            LIMIT ? OFFSET ?
        ";
    } else {
        $sql = "
            SELECT
                u.username,
                sp.gold,
                sp.silver,
                sp.bronze,
                sp.total_caps,
                sp.unique_caps,
                sp.last_active_at,
                sp.server_id,
                s.server
            FROM users u
            JOIN server_profiles sp ON sp.user_id = u.id
            JOIN servers s ON s.id = sp.server_id
            $where
            ORDER BY $orderBy, u.id ASC
            LIMIT ? OFFSET ?
        ";
    }

    array_push($params, $limit, $offset);
    array_push($types, SQLITE3_INTEGER, SQLITE3_INTEGER);
    return fetchAll(executePrepared($db, $sql, $params, $types));
}
