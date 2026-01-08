# Plan 5 - OTP API (PHP)

REST API for generating and validating OTP codes with expiration.

## Features
- Generate OTP with 5-minute expiration
- Validate OTP codes
- Multiple users can have same OTP code simultaneously
- Header-based authentication for user identification

## Setup
1. Configure database in `config.php`
2. Run with PHP built-in server:
```bash
php -S localhost:3005
```

## API Endpoints

### Generate OTP
```bash
POST /generate-otp
Headers: Authorization: user-token-123
```

### Validate OTP
```bash
POST /validate-otp
Headers: Authorization: user-token-123
Body: {"otp_code": "123456"}
```

### Check Active OTP
```bash
GET /check-otp
Headers: Authorization: user-token-123
```

## Testing
```bash
# Generate OTP for user1
curl -X POST http://localhost:3005/generate-otp \
  -H "Authorization: user1"

# Generate OTP for user2 (can have same code)
curl -X POST http://localhost:3005/generate-otp \
  -H "Authorization: user2"

# Validate OTP
curl -X POST http://localhost:3005/validate-otp \
  -H "Authorization: user1" \
  -H "Content-Type: application/json" \
  -d '{"otp_code": "123456"}'
```
