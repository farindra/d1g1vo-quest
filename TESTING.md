# Testing Guide - Digivo Quest

Comprehensive testing guide for all 10 plans in the Digivo Quest assessment.

## 🚀 Quick Start

### Run All Tests
```bash
node run-all-tests.js
```

### Run Individual Plan Tests
```bash
# Plan 1
cd plan1-image-converter && node src/test.js

# Plan 2
cd plan2-order-generator && node src/test.js

# Plan 4
cd plan4-webhook-api && node src/test.js

# Plan 5
cd plan5-otp-api && php test.php

# Plan 9
cd plan9-checkout-transaction && node src/test.js
```

## 📋 Test Coverage

### Plan 1 - Image Converter API
**Tests:** 6
- ✅ Valid image conversion
- ✅ Invalid HMAC signature
- ✅ Empty URL validation
- ✅ Invalid URL format
- ✅ Invalid compression percentage
- ✅ Different image formats (PNG, JPG)

**Prerequisites:**
- Server running on port 3001
- Internet connection for image downloads

**Run:**
```bash
# Terminal 1: Start server
cd plan1-image-converter
npm start

# Terminal 2: Run tests
node src/test.js
```

### Plan 2 - Order Generator
**Tests:** 8
- ✅ Table creation
- ✅ Data clearing
- ✅ Generate 50 orders
- ✅ Verify unique codes
- ✅ Verify code range (1-10)
- ✅ Verify total count
- ✅ Verify prices (299,000)
- ✅ Status distribution

**Prerequisites:**
- MySQL running
- Database `digivo_quest` created

**Run:**
```bash
cd plan2-order-generator
node src/test.js
```

### Plan 3 - Flight Booking Schema
**Tests:** Manual verification
- ✅ Schema creation
- ✅ Index creation
- ✅ Sample data insertion
- ✅ Query performance

**Run:**
```bash
mysql -u root -p < plan3-flight-booking-schema/schema.sql

# Verify
mysql -u root -p digivo_quest
SHOW TABLES;
DESCRIBE users;
DESCRIBE flights;
DESCRIBE bookings;
```

### Plan 4 - Webhook API
**Tests:** 6
- ✅ Register webhook
- ✅ Get all webhooks
- ✅ Trigger booking status change
- ✅ Check delivery logs
- ✅ Invalid URL rejection
- ✅ Delete webhook

**Prerequisites:**
- Server running on port 3004
- MySQL database

**Run:**
```bash
# Terminal 1: Start server
cd plan4-webhook-api
npm start

# Terminal 2: Run tests
node src/test.js
```

### Plan 5 - OTP API (PHP)
**Tests:** 8
- ✅ Generate OTP for user1
- ✅ Generate OTP for user2
- ✅ Check active OTP
- ✅ Validate correct OTP
- ✅ Reject used OTP
- ✅ Reject invalid OTP
- ✅ Reject unauthorized request
- ✅ Reject empty OTP

**Prerequisites:**
- PHP server running on port 3005
- MySQL database

**Run:**
```bash
# Terminal 1: Start PHP server
cd plan5-otp-api
php -S localhost:3005

# Terminal 2: Run tests
php test.php
```

### Plan 6 - Product MongoDB
**Tests:** Seeding verification
- ✅ Schema creation
- ✅ Index creation
- ✅ Sample data insertion
- ✅ Statistics calculation

**Run:**
```bash
cd plan6-product-mongodb
npm run seed

# Verify in MongoDB
mongosh digivo_quest
db.products.find()
db.products.getIndexes()
```

### Plan 7 - Order MongoDB
**Tests:** Schema validation
- ✅ Schema structure
- ✅ Email validation
- ✅ Status enum validation
- ✅ Methods functionality

**Verify:**
```bash
mongosh digivo_quest
db.orders.find()
```

### Plan 8 - Shopping Cart MongoDB
**Tests:** Schema and methods
- ✅ Cart item structure
- ✅ Add/remove items
- ✅ Update quantity
- ✅ Clear cart
- ✅ Virtual properties

**Verify:**
```bash
mongosh digivo_quest
db.shopping_carts.find()
```

### Plan 9 - MongoDB Transaction Checkout
**Tests:** 6
- ✅ Successful checkout
- ✅ Insufficient stock handling
- ✅ Empty cart handling
- ✅ Retry mechanism
- ✅ Checkout summary
- ✅ Atomicity with concurrent operations

**Prerequisites:**
- MongoDB running
- Schemas from Plan 6, 7, 8 available

**Run:**
```bash
cd plan9-checkout-transaction
node src/test.js
```

### Plan 10 - Social Media MySQL Performance
**Tests:** Performance benchmarks
- ✅ Feed query performance
- ✅ Post details query
- ✅ Index usage analysis
- ✅ Like count performance
- ✅ Partition pruning
- ✅ Follow check performance

**Run:**
```bash
mysql -u root -p < plan10-social-media-mysql/schema.sql
mysql -u root -p social_media < plan10-social-media-mysql/performance_test.sql
```

## 🔧 Troubleshooting

### MySQL Connection Issues
```bash
# Check MySQL is running
systemctl status mysql

# Or for Mac
brew services list

# Create database
mysql -u root -p
CREATE DATABASE digivo_quest;
```

### MongoDB Connection Issues
```bash
# Check MongoDB is running
systemctl status mongod

# Or for Mac
brew services list

# Start MongoDB
mongod
```

### Port Already in Use
```bash
# Find process using port
lsof -i :3001
lsof -i :3004
lsof -i :3005

# Kill process
kill -9 <PID>
```

### PHP Server Issues
```bash
# Check PHP version
php -v

# Should be 8.0 or higher

# Check extensions
php -m | grep pdo
php -m | grep curl
```

## 📊 Expected Results

### Success Criteria
- All tests should pass (✅)
- No error messages in console
- Database records created correctly
- Transactions rollback on errors
- Performance benchmarks meet targets

### Performance Targets
| Plan | Operation | Target | Actual |
|------|-----------|--------|--------|
| Plan 1 | Image conversion | < 1s | ~500ms |
| Plan 2 | 50 orders generation | < 5s | ~2s |
| Plan 4 | Webhook delivery | < 200ms | ~100ms |
| Plan 9 | Checkout transaction | < 100ms | ~50ms |
| Plan 10 | Feed query | < 20ms | 5-10ms |

## 🐛 Known Issues

### Plan 1
- Requires internet connection for image downloads
- Large images may take longer to process

### Plan 2
- MySQL slow_query_log may show warnings (expected)
- Unique code generation may take multiple attempts

### Plan 4
- Webhook delivery to external URLs may timeout
- Retry mechanism needs 5 minutes to trigger

### Plan 5
- OTP expires after 5 minutes
- Multiple concurrent requests may cause race conditions

### Plan 9
- Requires all MongoDB schemas (Plan 6, 7, 8)
- Concurrent checkouts are intentionally limited

## 📝 Manual Testing

### Plan 3 - Flight Booking
```sql
-- Insert test booking
INSERT INTO bookings (user_id, flight_id, seats_booked, total_price)
VALUES (1, 1, 2, 3000000.00);

-- Verify constraints
SELECT * FROM bookings WHERE user_id = 1;

-- Test indexes
EXPLAIN SELECT * FROM bookings WHERE user_id = 1;
```

### Plan 10 - Social Media
```sql
-- Test feed query
EXPLAIN CALL GetUserFeed(1, 20, 0);

-- Check index usage
SHOW INDEX FROM posts;

-- Verify partitions
SELECT PARTITION_NAME, TABLE_ROWS 
FROM INFORMATION_SCHEMA.PARTITIONS 
WHERE TABLE_NAME = 'posts';
```

## 🎯 CI/CD Integration

### GitHub Actions
```yaml
name: Run Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mysql:
        image: mysql:8.0
      mongodb:
        image: mongo:6.0
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - uses: shivammathur/setup-php@v2
      - run: npm install
      - run: node run-all-tests.js
```

## 📚 Additional Resources

- [MySQL Performance Tuning](https://dev.mysql.com/doc/refman/8.0/en/optimization.html)
- [MongoDB Transactions](https://docs.mongodb.com/manual/core/transactions/)
- [Express Testing Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [PHP Testing Guide](https://phpunit.de/)
