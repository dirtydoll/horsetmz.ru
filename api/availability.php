<?php
declare(strict_types=1);
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    echo json_encode(['error' => 'Метод не поддерживается'], JSON_UNESCAPED_UNICODE);
    exit;
}

$month = $_GET['month'] ?? '';
$monthDate = DateTimeImmutable::createFromFormat('!Y-m', $month);
if (!$monthDate || $monthDate->format('Y-m') !== $month) {
    http_response_code(422);
    echo json_encode(['error' => 'Неверный месяц'], JSON_UNESCAPED_UNICODE);
    exit;
}

$start = $month . '-01';
$end = date('Y-m-d', strtotime($start . ' +1 month'));
$stmt = $pdo->prepare("SELECT booking_date, TIME_FORMAT(start_time, '%H:%i') AS start_time
    FROM bookings WHERE booking_date >= ? AND booking_date < ? AND status IN ('pending','confirmed')");
$stmt->execute([$start, $end]);
$busy = [];
foreach ($stmt->fetchAll() as $row) {
    $busy[$row['booking_date']][] = $row['start_time'];
}
foreach ($busy as &$times) {
    sort($times);
}
unset($times);

echo json_encode([
    'busy' => $busy,
    'slots' => ['10:00','12:00','14:00','16:00','18:00'],
], JSON_UNESCAPED_UNICODE);
