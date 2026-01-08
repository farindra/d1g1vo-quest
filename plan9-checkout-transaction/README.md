# Plan 9 - MongoDB Transaction Checkout

Atomic checkout process using MongoDB transactions.

## Features
- Atomic transactions (all or nothing)
- Stock validation and reduction
- Order creation
- Shopping cart cleanup
- Automatic retry with exponential backoff
- Async/non-blocking operations

## Transaction Steps
1. Get active shopping cart
2. Validate stock availability for all items
3. Create orders for each cart item
4. Reduce product stock and update sales
5. Clear shopping cart

## Rollback Scenarios
- Insufficient stock
- Product not found
- Cart is empty
- Any database error

## API Endpoints

### Get Checkout Summary
```bash
GET /api/checkout/summary/:email
```

### Process Checkout
```bash
POST /api/checkout
{
  "email": "customer@example.com"
}
```

## Usage
```javascript
const checkoutService = new CheckoutService(Product, Order, ShoppingCart);

// Process checkout
const result = await checkoutService.checkoutWithRetry('user@example.com');

if (result.success) {
  console.log('Orders created:', result.orders);
} else {
  console.error('Checkout failed:', result.error);
}
```

## Error Handling
- Stock validation errors (no retry)
- Transient errors (automatic retry with backoff)
- Maximum 3 retry attempts
- Session cleanup in finally block
