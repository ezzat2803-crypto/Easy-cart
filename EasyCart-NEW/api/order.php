<?php
// Validates an order on the server and saves it.
require __DIR__ . '/db.php';

$isJson = stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') === 0;
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !$isJson) {
    reply(['ok' => false, 'message' => 'Send a JSON POST request.'], 405);
}
$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) reply(['ok' => false, 'message' => 'Invalid JSON.'], 400);

// Same rules as js/validation.js (never trust the browser).
$rules = [
    'fullName' => ["/^[\\p{L}\\p{M} .'-]{3,80}$/u", 'Enter your name (3 to 80 letters).'],
    'email'    => ['/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i', 'Enter an email like name@example.com.'],
    'phone'    => ['/^01[0125][0-9]{8}$/', 'Enter an 11-digit Egyptian mobile number.'],
    'city'     => ['/^.+$/u', 'Choose a city.'],
    'address'  => ['/^.{5,150}$/u', 'Enter your street address (at least 5 characters).'],
    'notes'    => ['/^[\s\S]{0,250}$/u', 'Keep notes under 250 characters.'],
];
$clean = [];
$errors = [];
foreach ($rules as $name => [$pattern, $message]) {
    $value = is_string($input[$name] ?? null) ? trim($input[$name]) : '';
    if (!preg_match($pattern, $value)) $errors[$name] = $message;
    $clean[$name] = $value;
}
$cities = [];
foreach (simplexml_load_file(__DIR__ . '/../data/cities.xml')->city as $city) $cities[] = (string) $city;
if (!in_array($clean['city'], $cities, true)) $errors['city'] = 'Choose a city from the list.';
if ($errors) reply(['ok' => false, 'errors' => $errors], 422);

try {
    $db = db();
    // Prices always come from the database, not from the browser.
    $find = $db->prepare('SELECT price FROM products WHERE id = ?');
    $lines = [];
    $subtotal = 0;
    foreach (is_array($input['items'] ?? null) ? $input['items'] : [] as $item) {
        $id = filter_var($item['id'] ?? null, FILTER_VALIDATE_INT);
        $qty = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 10]]);
        $find->execute([$id ?: 0]);
        $price = $find->fetchColumn();
        if ($price === false || $qty === false || isset($lines[$id])) reply(['ok' => false, 'message' => 'Your bag has an invalid item.'], 422);
        $lines[$id] = [$qty, (int) $price];
        $subtotal += $qty * $price;
    }
    if (!$lines) reply(['ok' => false, 'message' => 'Your bag is empty.'], 422);
    $total = $subtotal + ($subtotal >= 1000 ? 0 : 50);

    // A transaction saves the order and its items together, or nothing.
    $db->beginTransaction();
    $db->prepare('INSERT INTO orders (full_name, email, phone, city, address, notes, total) VALUES (?, ?, ?, ?, ?, ?, ?)')
       ->execute([...array_values($clean), $total]);
    $orderId = (int) $db->lastInsertId();
    $add = $db->prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
    foreach ($lines as $id => [$qty, $price]) $add->execute([$orderId, $id, $qty, $price]);
    $db->commit();
} catch (PDOException $e) {
    reply(['ok' => false, 'message' => 'Database error. Please try again.'], 500);
}
reply(['ok' => true, 'order' => 'EC-' . str_pad((string) $orderId, 6, '0', STR_PAD_LEFT), 'total' => $total]);
