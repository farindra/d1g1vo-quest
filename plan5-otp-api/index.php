<?php
header('Content-Type: application/json');
require_once 'config.php';
require_once 'OTPService.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Get Authorization header
$headers = getallheaders();
$authToken = $headers['Authorization'] ?? '';

if (empty($authToken)) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'Authorization header is required'
    ]);
    exit;
}

$otpService = new OTPService($pdo);

// Routes
if ($method === 'POST' && strpos($path, '/generate-otp') !== false) {
    $otpService->generateOTP($authToken);
} elseif ($method === 'POST' && strpos($path, '/validate-otp') !== false) {
    $input = json_decode(file_get_contents('php://input'), true);
    $otpService->validateOTP($authToken, $input['otp_code'] ?? '');
} elseif ($method === 'GET' && strpos($path, '/check-otp') !== false) {
    $otpService->checkActiveOTP($authToken);
} else {
    http_response_code(404);
    echo json_encode([
        'status' => 'error',
        'message' => 'Endpoint not found'
    ]);
}
?>
