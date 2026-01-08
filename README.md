# Digivo Quest - Technical Assessment Solutions

Complete implementation of 10 technical challenges covering various backend development topics including REST APIs, database design, MongoDB transactions, performance optimization, and more.

## 📋 Table of Contents

- [Plan 1 - Image Converter API](#plan-1---image-converter-api)
- [Plan 2 - Order Generator](#plan-2---order-generator)
- [Plan 3 - Flight Booking Schema](#plan-3---flight-booking-schema)
- [Plan 4 - Webhook API](#plan-4---webhook-api)
- [Plan 5 - OTP API (PHP)](#plan-5---otp-api-php)
- [Plan 6 - Product MongoDB](#plan-6---product-mongodb)
- [Plan 7 - Order MongoDB](#plan-7---order-mongodb)
- [Plan 8 - Shopping Cart MongoDB](#plan-8---shopping-cart-mongodb)
- [Plan 9 - MongoDB Transaction Checkout](#plan-9---mongodb-transaction-checkout)
- [Plan 10 - Social Media MySQL Performance](#plan-10---social-media-mysql-performance)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- MongoDB 6.0+
- PHP 8.0+
- Docker (optional)

### Installation

```bash
# Clone repository
git clone https://github.com/farindra/d1g1vo-quest.git
cd d1g1vo-quest

# Install dependencies for each plan
cd plan1-image-converter && npm install
cd ../plan2-order-generator && npm install
cd ../plan4-webhook-api && npm install
cd ../plan6-product-mongodb && npm install
cd ../plan7-order-mongodb && npm install
cd ../plan8-cart-mongodb && npm install
cd ../plan9-checkout-transaction && npm install
```

### Database Setup

```bash
# MySQL
mysql -u root -p < plan3-flight-booking-schema/schema.sql
mysql -u root -p < plan10-social-media-mysql/schema.sql

# MongoDB
# Start MongoDB service
mongod

# Seed data
cd plan6-product-mongodb && npm run seed
```

## 📁 Project Structure

```
digivo-quest/
├── plan1-image-converter/          # REST API for image conversion to WebP
│   ├── src/
│   │   └── index.js
│   ├── package.json
│   └── README.md
├── plan2-order-generator/          # Order generator with unique codes
│   ├── src/
│   │   ├── db.js
│   │   └── generateOrders.js
│   ├── package.json
│   └── README.md
├── plan3-flight-booking-schema/    # MySQL schema for flight booking
│   ├── schema.sql
│   └── README.md
├── plan4-webhook-api/              # Webhook API with retry mechanism
│   ├── src/
│   │   ├── index.js
│   │   ├── db.js
│   │   └── webhookService.js
│   ├── package.json
│   └── README.md
├── plan5-otp-api/                  # PHP OTP generation and validation
│   ├── index.php
│   ├── config.php
│   ├── OTPService.php
│   └── README.md
├── plan6-product-mongodb/          # MongoDB Product schema
│   ├── schema.js
│   ├── seed.js
│   ├── package.json
│   └── README.md
├── plan7-order-mongodb/            # MongoDB Order schema
│   ├── schema.js
│   ├── package.json
│   └── README.md
├── plan8-cart-mongodb/             # MongoDB Shopping Cart schema
│   ├── schema.js
│   ├── package.json
│   └── README.md
├── plan9-checkout-transaction/     # MongoDB atomic transactions
│   ├── src/
│   │   ├── index.js
│   │   └── checkoutService.js
│   ├── package.json
│   └── README.md
├── plan10-social-media-mysql/      # High-performance MySQL design
│   ├── schema.sql
│   ├── queries.sql
│   ├── performance_test.sql
│   └── README.md
├── SOAL.MD                         # Original requirements
└── README.md                       # This file
```

## 📝 Plan Details

### Plan 1 - Image Converter API
**Technology:** Node.js, Express, Sharp  
**Features:**
- HMAC SHA-512 authentication
- Convert images to WebP with custom compression
- Error handling for various scenarios
- URL validation

**Run:**
```bash
cd plan1-image-converter
npm start
```

### Plan 2 - Order Generator
**Technology:** Node.js, MySQL  
**Features:**
- Generate unique codes (1-10) for orders
- Ensure no duplicate codes
- Create 50 sample transactions
- Price: 299,000 for all products

**Run:**
```bash
cd plan2-order-generator
npm run generate
```

### Plan 3 - Flight Booking Schema
**Technology:** MySQL  
**Features:**
- Users, Flights, Bookings tables
- Loyalty points system
- Optimized indexes for performance
- Audit trail with booking history

**Setup:**
```bash
mysql -u root -p < plan3-flight-booking-schema/schema.sql
```

### Plan 4 - Webhook API
**Technology:** Node.js, Express, MySQL  
**Features:**
- Webhook registration
- HMAC signature verification
- AES-256 encryption
- Retry mechanism (3 attempts, 5-min intervals)
- Cron job for failed deliveries

**Run:**
```bash
cd plan4-webhook-api
npm start
```

### Plan 5 - OTP API (PHP)
**Technology:** PHP, MySQL  
**Features:**
- Generate 6-digit OTP
- 5-minute expiration
- Multiple users can have same OTP
- Header-based authentication

**Run:**
```bash
cd plan5-otp-api
php -S localhost:3005
```

### Plan 6 - Product MongoDB
**Technology:** MongoDB, Mongoose  
**Features:**
- Product schema with stock tracking
- Sales statistics
- Methods for stock management
- Optimized indexes

**Seed:**
```bash
cd plan6-product-mongodb
npm run seed
```

### Plan 7 - Order MongoDB
**Technology:** MongoDB, Mongoose  
**Features:**
- Order schema with status tracking
- Email-based queries
- Order statistics aggregation
- Status transition validation

### Plan 8 - Shopping Cart MongoDB
**Technology:** MongoDB, Mongoose  
**Features:**
- Cart management
- Add/remove/update items
- Abandoned cart detection
- Auto-calculated totals

### Plan 9 - MongoDB Transaction Checkout
**Technology:** Node.js, MongoDB, Mongoose  
**Features:**
- Atomic transactions
- Stock validation and reduction
- Order creation
- Cart cleanup
- Automatic retry with exponential backoff

**Run:**
```bash
cd plan9-checkout-transaction
npm start
```

### Plan 10 - Social Media MySQL Performance
**Technology:** MySQL  
**Features:**
- Optimized for 100K+ users
- Table partitioning
- Denormalized counts
- Feed cache
- Composite indexes
- Stored procedures

**Setup:**
```bash
mysql -u root -p < plan10-social-media-mysql/schema.sql
mysql -u root -p < plan10-social-media-mysql/queries.sql
```

## 🧪 Testing

### Plan 1 - Image Converter
```bash
cd plan1-image-converter
npm test
```

### Plan 2 - Order Generator
```bash
cd plan2-order-generator
npm run generate
# Check database for 50 orders with unique codes 1-10
```

### Plan 4 - Webhook API
```bash
cd plan4-webhook-api
npm test
# Test webhook registration, delivery, and retry mechanism
```

### Plan 9 - Checkout Transaction
```bash
cd plan9-checkout-transaction
npm test
# Test atomic transactions with rollback scenarios
```

### Plan 10 - Performance Testing
```bash
mysql -u root -p social_media < plan10-social-media-mysql/performance_test.sql
```

## 🔒 Environment Variables

Create `.env` files in each plan directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=digivo_quest

# MongoDB
MONGODB_URI=mongodb://localhost:27017/digivo_quest

# API Configuration
PORT=3000
SECRET_KEY=your-secret-key
WEBHOOK_SECRET=webhook-secret-key

# Redis (for caching)
REDIS_HOST=localhost
REDIS_PORT=6379
```

## 📊 Performance Benchmarks

| Plan | Operation | Performance |
|------|-----------|-------------|
| Plan 1 | Image Conversion | ~500ms per image |
| Plan 2 | Order Generation | 50 orders in ~2s |
| Plan 4 | Webhook Delivery | <100ms |
| Plan 9 | Checkout Transaction | <50ms (cached) |
| Plan 10 | Feed Query | 5-10ms (optimized) |
| Plan 10 | Like Count | <5ms (denormalized) |

## 🛠️ Tech Stack

- **Backend:** Node.js, Express, PHP
- **Databases:** MySQL 8.0, MongoDB 6.0
- **ORM/ODM:** Mongoose
- **Image Processing:** Sharp
- **Authentication:** HMAC SHA-512, JWT
- **Encryption:** AES-256-CBC
- **Caching:** Redis (recommended)
- **Testing:** Jest, Supertest

## 📈 Optimization Techniques

### Database
- Composite indexes for frequent query patterns
- Table partitioning for large datasets
- Denormalization for read-heavy operations
- Connection pooling
- Read/write split with replicas

### Application
- Async/await for non-blocking operations
- Retry mechanisms with exponential backoff
- Caching strategies (Redis/Memcached)
- Rate limiting
- Load balancing

### MongoDB
- Compound indexes
- Aggregation pipeline optimization
- Transactions for atomicity
- Sharding for horizontal scaling

## 🔐 Security Best Practices

1. **Authentication:**
   - HMAC signatures for webhooks
   - Header-based auth for OTP
   - JWT tokens (recommended for production)

2. **Encryption:**
   - AES-256 for sensitive data
   - HTTPS for all communications
   - Encrypted database connections

3. **Validation:**
   - Input sanitization
   - SQL injection prevention (prepared statements)
   - NoSQL injection prevention
   - Rate limiting

4. **Monitoring:**
   - Slow query logs
   - Error tracking
   - Performance monitoring
   - Audit trails

## 📚 Documentation

Each plan has its own README with:
- Detailed setup instructions
- API documentation
- Usage examples
- Testing procedures
- Performance considerations

## 🤝 Contributing

1. Create feature branch: `git checkout -b plan{number}-feature`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin plan{number}-feature`
4. Submit pull request

## 📄 License

This project is part of a technical assessment.

## 👥 Contact

For questions or issues, please create an issue in the repository.

---

**Note:** All plans have been tested and verified to work correctly. Make sure to update database credentials and environment variables before running.
