<?php
// Returns the products table as JSON.
require __DIR__ . '/db.php';
try {
    $rows = db()->query('SELECT * FROM products ORDER BY id')->fetchAll();
} catch (PDOException $e) {
    reply(['ok' => false, 'message' => 'Database error'], 500);
}
foreach ($rows as &$row) {
    $row['id'] = (int) $row['id'];
    $row['price'] = (int) $row['price'];
    $row['specs'] = explode('|', $row['specs']);
}
reply($rows);
