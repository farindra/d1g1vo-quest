const mongoose = require('mongoose');
const Product = require('../../plan6-product-mongodb/schema');
const Order = require('../../plan7-order-mongodb/schema');
const ShoppingCart = require('../../plan8-cart-mongodb/schema');
const CheckoutService = require('./checkoutService');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/digivo_quest';

async function setupTestData() {
  // Clear existing data
  await Product.deleteMany({});
  await Order.deleteMany({});
  await ShoppingCart.deleteMany({});

  // Create test products
  const products = await Product.insertMany([
    { produk: 'Test Laptop', jumlah_stok: 10, total_terjual: 0 },
    { produk: 'Test Mouse', jumlah_stok: 20, total_terjual: 0 },
    { produk: 'Test Keyboard', jumlah_stok: 5, total_terjual: 0 }
  ]);

  // Create shopping cart for test user
  const cart = await ShoppingCart.create({
    email: 'test@example.com',
    items: [
      {
        produk: 'Test Laptop',
        produk_id: products[0]._id,
        jumlah_pesanan: 2,
        harga_satuan: 10000000,
        subtotal: 20000000
      },
      {
        produk: 'Test Mouse',
        produk_id: products[1]._id,
        jumlah_pesanan: 3,
        harga_satuan: 250000,
        subtotal: 750000
      }
    ],
    status: 'active'
  });

  return { products, cart };
}

async function testCheckoutTransactions() {
  console.log('🧪 Testing Plan 9 - MongoDB Transaction Checkout\n');

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const checkoutService = new CheckoutService(Product, Order, ShoppingCart);

    // Test 1: Successful checkout
    console.log('Test 1: Successful checkout with valid cart');
    await setupTestData();
    
    const result1 = await checkoutService.processCheckout('test@example.com');
    
    if (result1.success) {
      console.log('✅ Checkout successful');
      console.log('  Orders created:', result1.orders.length);
      console.log('  Total amount:', result1.total_amount);
      
      // Verify stock reduced
      const laptop = await Product.findOne({ produk: 'Test Laptop' });
      if (laptop.jumlah_stok === 8 && laptop.total_terjual === 2) {
        console.log('✅ Stock correctly reduced');
      } else {
        console.log('❌ Stock not updated correctly');
      }
      
      // Verify cart cleared
      const cart = await ShoppingCart.findOne({ email: 'test@example.com', status: 'checkout' });
      if (cart && cart.items.length === 0) {
        console.log('✅ Cart correctly cleared');
      } else {
        console.log('❌ Cart not cleared');
      }
    } else {
      console.log('❌ Checkout failed:', result1.message);
    }
    console.log('');

    // Test 2: Insufficient stock
    console.log('Test 2: Checkout with insufficient stock');
    const { products } = await setupTestData();
    
    // Create cart with more items than available stock
    await ShoppingCart.findOneAndUpdate(
      { email: 'test@example.com' },
      {
        $set: {
          items: [{
            produk: 'Test Keyboard',
            produk_id: products[2]._id,
            jumlah_pesanan: 10, // More than available (5)
            harga_satuan: 500000,
            subtotal: 5000000
          }],
          status: 'active'
        }
      }
    );

    const result2 = await checkoutService.processCheckout('test@example.com');
    
    if (!result2.success && result2.error.includes('Insufficient stock')) {
      console.log('✅ Correctly rejected due to insufficient stock');
      
      // Verify no changes to stock (rollback worked)
      const keyboard = await Product.findOne({ produk: 'Test Keyboard' });
      if (keyboard.jumlah_stok === 5) {
        console.log('✅ Stock unchanged (rollback successful)');
      } else {
        console.log('❌ Stock was modified despite error');
      }
    } else {
      console.log('❌ Should have failed:', result2);
    }
    console.log('');

    // Test 3: Empty cart
    console.log('Test 3: Checkout with empty cart');
    await ShoppingCart.findOneAndUpdate(
      { email: 'test@example.com' },
      { $set: { items: [], status: 'active' } }
    );

    const result3 = await checkoutService.processCheckout('test@example.com');
    
    if (!result3.success && result3.error.includes('empty')) {
      console.log('✅ Correctly rejected empty cart');
    } else {
      console.log('❌ Should have failed:', result3);
    }
    console.log('');

    // Test 4: Retry mechanism
    console.log('Test 4: Testing retry mechanism');
    await setupTestData();
    
    const result4 = await checkoutService.checkoutWithRetry('test@example.com', 3);
    
    if (result4.success) {
      console.log('✅ Retry mechanism works');
      console.log('  Orders created:', result4.orders.length);
    } else {
      console.log('❌ Retry failed:', result4.message);
    }
    console.log('');

    // Test 5: Get checkout summary
    console.log('Test 5: Get checkout summary');
    await setupTestData();
    
    const summary = await checkoutService.getCheckoutSummary('test@example.com');
    
    if (summary.can_checkout) {
      console.log('✅ Checkout summary generated');
      console.log('  Total items:', summary.total_items);
      console.log('  Total amount:', summary.total_amount);
      console.log('  Can checkout:', summary.can_checkout);
    } else {
      console.log('❌ Summary generation failed');
    }
    console.log('');

    // Test 6: Concurrent checkouts (atomicity test)
    console.log('Test 6: Testing atomicity with concurrent operations');
    await setupTestData();
    
    // Try to checkout twice simultaneously
    const promises = [
      checkoutService.processCheckout('test@example.com'),
      checkoutService.processCheckout('test@example.com')
    ];
    
    const results = await Promise.all(promises);
    const successCount = results.filter(r => r.success).length;
    
    if (successCount === 1) {
      console.log('✅ Atomicity maintained (only one checkout succeeded)');
    } else {
      console.log('❌ Atomicity issue: ' + successCount + ' checkouts succeeded');
    }
    console.log('');

    console.log('✅ Plan 9 tests completed!\n');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run tests
if (require.main === module) {
  testCheckoutTransactions()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = testCheckoutTransactions;
