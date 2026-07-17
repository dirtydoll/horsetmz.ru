CREATE DATABASE IF NOT EXISTS horse_booking CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE horse_booking;

CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(80) NOT NULL,
    phone VARCHAR(25) NOT NULL,
    service VARCHAR(100) NOT NULL,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    status ENUM('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    active_slot VARCHAR(32) GENERATED ALWAYS AS (
        CASE WHEN status IN ('pending','confirmed') THEN CONCAT(booking_date, ' ', start_time) ELSE NULL END
    ) STORED,
    UNIQUE KEY unique_active_slot (active_slot),
    INDEX booking_date_idx (booking_date),
    INDEX status_idx (status)
) ENGINE=InnoDB;
