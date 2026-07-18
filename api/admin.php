<?php
declare(strict_types=1);
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("SELECT id, customer_name, phone, service, booking_date,
        TIME_FORMAT(start_time, '%H:%i') AS start_time, status, created_at
        FROM bookings
        ORDER BY (booking_date >= CURDATE()) DESC,
            CASE WHEN booking_date >= CURDATE() THEN booking_date END ASC,
            CASE WHEN booking_date < CURDATE() THEN booking_date END DESC,
            start_time ASC
        LIMIT 300");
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
    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Заявка не найдена'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    echo json_encode(['success' => true, 'id' => $id, 'status' => $status], JSON_UNESCAPED_UNICODE);
    exit;
}

header('Allow: GET, POST');
http_response_code(405);
echo json_encode(['error' => 'Метод не поддерживается'], JSON_UNESCAPED_UNICODE);
