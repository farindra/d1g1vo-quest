# Plan 1 - Image to WEBP Converter API

REST API untuk mengkonversi gambar menjadi format WEBP dengan kompresi.

## Features
- HMAC SHA-512 authentication
- Convert images to WEBP format
- Customizable compression percentage
- Error handling for various scenarios

## Installation
```bash
npm install
```

## Run
```bash
npm start
# or for development
npm run dev
```

## Test
```bash
npm test
```

## Usage

### Generate HMAC
```javascript
const crypto = require('crypto');
const body = {
  "url_gambar": "https://example.com/image.jpg",
  "persentase_kompresi": 60
};
const hash = crypto.createHmac('sha512', 'your-secret-key')
  .update(JSON.stringify(body))
  .digest('hex');
```

### API Request
```bash
curl -X POST http://localhost:3001/convert-to-webp \
  -H "Content-Type: application/json" \
  -H "Authorization: {HMAC_HASH}" \
  -d '{
    "url_gambar": "https://example.com/image.jpg",
    "persentase_kompresi": 60
  }'
```

## Response
```json
{
  "status": "success",
  "message": "Gambar berhasil dikonversi ke WEBP",
  "url_webp": "/output/1234567890-abc.webp",
  "ukuran_webp": "125.43 KB"
}
```
