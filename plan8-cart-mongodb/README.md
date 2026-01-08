# Plan 8 - Shopping Cart MongoDB Collection

MongoDB collection schema for shopping cart management.

## Schema Fields
- `_id`: MongoDB ObjectId
- `email`: Customer email (indexed)
- `items`: Array of cart items
  - `produk`: Product name
  - `produk_id`: Reference to Product
  - `jumlah_pesanan`: Quantity
  - `harga_satuan`: Unit price
  - `subtotal`: Item subtotal
- `tanggal_add_to_cart`: First item added date
- `last_updated`: Last modification date
- `status`: Cart status (active/checkout/abandoned)

## Indexes
- `email, status`: Find user's active cart
- `items.produk_id`: Product queries
- `last_updated`: Abandoned cart queries

## Methods
- `addItem(productData)`: Add/update item
- `removeItem(produk_id)`: Remove item
- `updateItemQuantity(produk_id, quantity)`: Update quantity
- `clearCart()`: Empty cart
- `getOrCreateCart(email)`: Get or create cart
- `getAbandonedCarts(daysOld)`: Find abandoned carts

## Virtuals
- `total_items`: Total quantity
- `total_harga`: Total price
