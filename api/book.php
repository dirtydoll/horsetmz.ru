<?php
declare(strict_types=1);
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Метод не поддерживается'], JSON_UNESCAPED_UNICODE);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true) ?: [];
$name = trim((string)($data['name'] ?? ''));
$phone = trim((string)($data['phone'] ?? ''));
$service = trim((string)($data['service'] ?? ''));
$date = (string)($data['date'] ?? '');
$time = (string)($data['time'] ?? '');
$allowedTimes = ['10:00','12:00','14:00','16:00','18:00'];

if (mb_strlen($name) < 2 || mb_strlen($name) > 80 || !preg_match('/^[0-9+()\-\s]{7,25}$/', $phone)
    || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !in_array($time, $allowedTimes, true)
    || strtotime($date) < strtotime(date('Y-m-d'))) {
    http_response_code(422);
    echo json_encode(['error' => 'Проверьте заполненные данные'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $stmt = $pdo->prepare('INSERT INTO bookings (customer_name, phone, service, booking_date, start_time) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$name, $phone, $service, $date, $time . ':00']);
    http_response_code(201);
    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    if ((int)$e->errorInfo[1] === 1062) {
        http_response_code(409);
        echo json_encode(['error' => 'Это время уже занято. Выберите другое.'], JSON_UNESCAPED_UNICODE);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Не удалось сохранить заявку'], JSON_UNESCAPED_UNICODE);
    }
}
