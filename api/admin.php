<?php
declare(strict_types=1);
require __DIR__ . '/db.php';

$providedKey = $_SERVER['HTTP_X_ADMIN_KEY'] ?? '';
if (!$providedKey || !hash_equals((string)$config['admin_key'], $providedKey)) {
    http_response_code(401);
    echo json_encode(['error' => 'Неверный ключ администратора'], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("SELECT id, customer_name, phone, service, booking_date,
        TIME_FORMAT(start_time, '%H:%i') AS start_time, status, created_at
        FROM bookings WHERE booking_date >= CURDATE() ORDER BY booking_date, start_time");
    echo json_encode(['bookings' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true) ?: [];
    $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
    $status = $data['status'] ?? '';
    if (!$id || !in_array($status, ['pending','confirmed','cancelled'], true)) {
        http_response_code(422);
        echo json_encode(['error' => 'Неверные параметры'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $stmt = $pdo->prepare('UPDATE bookings SET status = ? WHERE id = ?');
    $stmt->execute([$status, $id]);
    echo json_encode(['success' => true], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Метод не поддерживается'], JSON_UNESCAPED_UNICODE);
