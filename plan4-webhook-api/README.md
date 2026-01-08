# Plan 4 - Webhook API with Retry Mechanism

Webhook API for third-party integrations with automatic retry and encryption.

## Features
- Webhook registration and management
- HMAC signature verification
- Payload encryption (AES-256-CBC)
- Automatic retry mechanism (3 attempts, 5-minute intervals)
- Backoff strategy for failed deliveries
- Comprehensive logging

## Installation
```bash
npm install
```

## Run
```bash
npm start
```

## API Endpoints

### Register Webhook
```bash
POST /api/webhooks/register
{
  "url": "https://example.com/webhook",
  "event_type": "booking.status.changed",
  "description": "Notify on booking status changes"
}
```

### Trigger Booking Status Change
```bash
POST /api/bookings/update-status
{
  "booking_id": 123,
  "old_status": "pending",
  "new_status": "paid"
}
```

### Get Webhook Logs
```bash
GET /api/webhooks/logs
```

## Webhook Payload Format
```json
{
  "event_type": "booking.status.changed",
  "data": "encrypted_payload",
  "iv": "initialization_vector",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Headers
- `X-Webhook-Signature`: HMAC SHA-256 signature
- `X-Event-Type`: Event type identifier

## Retry Mechanism
- Maximum 3 retry attempts
- 5-minute interval between retries
- Automatic cron job every 5 minutes
- Exponential backoff support

## Security
- HMAC SHA-256 signature verification
- AES-256-CBC payload encryption
- Configurable secret key
