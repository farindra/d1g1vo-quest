<?php
class OTPService {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    private function generateOTPCode() {
        return str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    public function generateOTP($userToken) {
        try {
            // Check if user has active OTP
            $stmt = $this->pdo->prepare("
                SELECT * FROM otp_codes 
                WHERE user_token = ? 
                AND is_used = FALSE 
                AND expires_at > NOW()
                ORDER BY created_at DESC
                LIMIT 1
            ");
            $stmt->execute([$userToken]);
            $activeOTP = $stmt->fetch();

            if ($activeOTP) {
                echo json_encode([
                    'status' => 'success',
                    'message' => 'Active OTP already exists',
                    'otp_code' => $activeOTP['otp_code'],
                    'expires_at' => $activeOTP['expires_at']
                ]);
                return;
            }

            // Generate new OTP
            $otpCode = $this->generateOTPCode();
            $expiresAt = date('Y-m-d H:i:s', strtotime('+' . OTP_EXPIRY_MINUTES . ' minutes'));

            $stmt = $this->pdo->prepare("
                INSERT INTO otp_codes (user_token, otp_code, expires_at)
                VALUES (?, ?, ?)
            ");
            $stmt->execute([$userToken, $otpCode, $expiresAt]);

            http_response_code(201);
            echo json_encode([
                'status' => 'success',
                'message' => 'OTP generated successfully',
                'otp_code' => $otpCode,
                'expires_at' => $expiresAt,
                'expires_in_minutes' => OTP_EXPIRY_MINUTES
            ]);

        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'status' => 'error',
                'message' => 'Failed to generate OTP: ' . $e->getMessage()
            ]);
        }
    }

    public function validateOTP($userToken, $otpCode) {
        try {
            if (empty($otpCode)) {
                http_response_code(400);
                echo json_encode([
                    'status' => 'error',
                    'message' => 'OTP code is required'
                ]);
                return;
            }

            // Find valid OTP
            $stmt = $this->pdo->prepare("
                SELECT * FROM otp_codes 
                WHERE user_token = ? 
                AND otp_code = ?
                AND is_used = FALSE 
                AND expires_at > NOW()
                ORDER BY created_at DESC
                LIMIT 1
            ");
            $stmt->execute([$userToken, $otpCode]);
            $otp = $stmt->fetch();

            if (!$otp) {
                http_response_code(400);
                echo json_encode([
                    'status' => 'error',
                    'message' => 'Invalid or expired OTP'
                ]);
                return;
            }

            // Mark OTP as used
            $stmt = $this->pdo->prepare("
                UPDATE otp_codes 
                SET is_used = TRUE, used_at = NOW()
                WHERE id = ?
            ");
            $stmt->execute([$otp['id']]);

            echo json_encode([
                'status' => 'success',
                'message' => 'OTP validated successfully'
            ]);

        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'status' => 'error',
                'message' => 'Failed to validate OTP: ' . $e->getMessage()
            ]);
        }
    }

    public function checkActiveOTP($userToken) {
        try {
            $stmt = $this->pdo->prepare("
                SELECT otp_code, expires_at FROM otp_codes 
                WHERE user_token = ? 
                AND is_used = FALSE 
                AND expires_at > NOW()
                ORDER BY created_at DESC
                LIMIT 1
            ");
            $stmt->execute([$userToken]);
            $otp = $stmt->fetch();

            if ($otp) {
                echo json_encode([
                    'status' => 'success',
                    'has_active_otp' => true,
                    'otp_code' => $otp['otp_code'],
                    'expires_at' => $otp['expires_at']
                ]);
            } else {
                echo json_encode([
                    'status' => 'success',
                    'has_active_otp' => false
                ]);
            }

        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'status' => 'error',
                'message' => 'Failed to check OTP: ' . $e->getMessage()
            ]);
        }
    }
}
?>
