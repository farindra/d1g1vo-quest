# Plan 2 - Order Generator with Unique Codes

Generate orders with unique codes (1-10) ensuring no duplicates.

## Features
- MySQL database integration
- Unique code generation (1-10)
- 50 transaction generation
- All products priced at 299,000

## Setup
1. Create MySQL database
2. Update DB credentials in `.env` or use defaults
3. Install dependencies

```bash
npm install
```

## Run
```bash
npm run generate
```

## Database Schema
```sql
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  produk_id INT NOT NULL,
  nama_produk VARCHAR(255) NOT NULL,
  harga INT NOT NULL,
  kode_unik INT NOT NULL,
  status ENUM('pending', 'paid', 'cancelled'),
  tanggal TIMESTAMP,
  UNIQUE KEY unique_kode (kode_unik)
);
```

## Environment Variables
- DB_HOST (default: localhost)
- DB_USER (default: root)
- DB_PASSWORD (default: '')
- DB_NAME (default: digivo_quest)
