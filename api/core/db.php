<?php
require_once __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/config.php';

function getDbConnection(): SQLite3 {
    // The site only reads data, so SQLite refuses any write
    $db = new SQLite3(DB_PATH, SQLITE3_OPEN_READONLY);
    $db->enableExceptions(true);
    $db->busyTimeout(2000);
    return $db;
}

function executeQuery(SQLite3 $db, string $sql): SQLite3Result {
    return $db->query($sql);
}

function executePrepared(SQLite3 $db, string $sql, array $params = [], array $types = []): SQLite3Result {
    $stmt = $db->prepare($sql);

    foreach ($params as $i => $val) {
        $stmt->bindValue($i + 1, $val, $types[$i] ?? SQLITE3_TEXT);
    }

    return $stmt->execute();
}

function escapeLike(string $value): string {
    return str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $value);
}

function fetchAll($result) {
    $data = [];
    while ($row = $result->fetchArray(SQLITE3_ASSOC)) {
        $data[] = $row;
    }
    return $data;
}

function paginationInfo(int $page, int $totalRecords, int $perPage): array {
    return [
        'currentPage'  => $page,
        'totalPages'   => (int)ceil($totalRecords / $perPage),
        'totalRecords' => $totalRecords,
        'perPage'      => $perPage
    ];
}
