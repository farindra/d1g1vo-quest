<?php
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'digivo_quest');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');
define('OTP_EXPIRY_MINUTES', 5);

try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
        DB_USER,
        DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );

    // Create OTP table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS otp_codes (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_token VARCHAR(255) NOT NULL,
            otp_code VARCHAR(6) NOT NULL,
            is_used BOOLEAN DEFAULT FALSE,
            expires_at DATETIME NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            used_at DATETIME NULL,
            INDEX idx_user_token (user_token),
            INDEX idx_otp_code (otp_code),
            INDEX idx_expires (expires_at),
            INDEX idx_composite (user_token, otp_code, is_used, expires_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database connection failed'
    ]);
    exit;
}
?>
