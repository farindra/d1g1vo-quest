# Plan 7 - Order MongoDB Collection

MongoDB collection schema for order management.

## Schema Fields
- `_id`: MongoDB ObjectId
- `produk`: Product name (String, required)
- `produk_id`: Reference to Product (ObjectId)
- `jumlah_pesanan`: Order quantity (Number, min: 1)
- `email`: Customer email (String, validated, indexed)
- `tanggal_order`: Order date (Date, default: now)
- `status`: Order status (enum)
- `total_harga`: Total price (Number)

## Indexes
- `email`: Customer queries
- `tanggal_order`: Date-based queries
- `status`: Status filtering
- Compound: `(email, tanggal_order)`, `(status, tanggal_order)`, `(produk_id, status)`

## Methods
- `cancel()`: Cancel order
- `updateStatus(newStatus)`: Update order status with validation
- `getOrdersByEmail(email, options)`: Get orders by customer
- `getOrderStats(email)`: Get order statistics

## Status Flow
pending → processing → shipped → delivered
         ↓
      cancelled
