# Plan 6 - Product MongoDB Collection

MongoDB collection schema for product management.

## Schema Fields
- `_id`: MongoDB ObjectId (auto-generated)
- `produk`: Product name (String, required, indexed)
- `jumlah_stok`: Stock quantity (Number, min: 0)
- `total_terjual`: Total sold (Number, min: 0)
- `timestamps`: createdAt, updatedAt (auto-generated)

## Indexes
- `produk`: For product name searches
- `jumlah_stok`: For stock queries
- `total_terjual`: For top-selling products (descending)
- `createdAt`: For chronological queries

## Methods

### Instance Methods
- `reduceStock(quantity)`: Reduce stock and increase total_terjual
- `addStock(quantity)`: Add stock

### Static Methods
- `getTopProducts(limit)`: Get best-selling products
- `getLowStockProducts(threshold)`: Get products with low stock

## Installation
```bash
npm install
```

## Seed Data
```bash
npm run seed
```

## Usage
```javascript
const Product = require('./schema');

// Get top products
const topProducts = await Product.getTopProducts(5);

// Reduce stock
const product = await Product.findById(productId);
await product.reduceStock(2);
```
