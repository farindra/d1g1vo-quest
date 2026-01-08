const mongoose = require('mongoose');

class CheckoutService {
  constructor(Product, Order, ShoppingCart) {
    this.Product = Product;
    this.Order = Order;
    this.ShoppingCart = ShoppingCart;
  }

  async processCheckout(email) {
    const session = await mongoose.startSession();
    
    try {
      // Start transaction
      await session.startTransaction();

      // 1. Get shopping cart
      const cart = await this.ShoppingCart.findOne({ 
        email, 
        status: 'active' 
      }).session(session);

      if (!cart || cart.items.length === 0) {
        throw new Error('Shopping cart is empty');
      }

      // 2. Validate and reduce stock for all products
      const stockUpdates = [];
      
      for (const item of cart.items) {
        const product = await this.Product.findById(item.produk_id).session(session);
        
        if (!product) {
          throw new Error(`Product not found: ${item.produk}`);
        }

        if (product.jumlah_stok < item.jumlah_pesanan) {
          throw new Error(
            `Insufficient stock for ${product.produk}. ` +
            `Available: ${product.jumlah_stok}, Requested: ${item.jumlah_pesanan}`
          );
        }

        stockUpdates.push({
          product,
          quantity: item.jumlah_pesanan
        });
      }

      // 3. Create orders for each item
      const orders = [];
      
      for (const item of cart.items) {
        const order = new this.Order({
          produk: item.produk,
          produk_id: item.produk_id,
          jumlah_pesanan: item.jumlah_pesanan,
          email: email,
          tanggal_order: new Date(),
          status: 'pending',
          total_harga: item.subtotal
        });

        await order.save({ session });
        orders.push(order);
      }

      // 4. Update stock and sales for all products
      for (const { product, quantity } of stockUpdates) {
        product.jumlah_stok -= quantity;
        product.total_terjual += quantity;
        await product.save({ session });
      }

      // 5. Clear shopping cart
      cart.items = [];
      cart.status = 'checkout';
      await cart.save({ session });

      // Commit transaction
      await session.commitTransaction();

      return {
        success: true,
        message: 'Checkout completed successfully',
        orders: orders.map(o => ({
          id: o._id,
          produk: o.produk,
          jumlah_pesanan: o.jumlah_pesanan,
          total_harga: o.total_harga,
          status: o.status
        })),
        total_amount: orders.reduce((sum, o) => sum + o.total_harga, 0)
      };

    } catch (error) {
      // Rollback transaction on error
      await session.abortTransaction();
      
      return {
        success: false,
        message: 'Checkout failed: ' + error.message,
        error: error.message
      };

    } finally {
      // End session
      await session.endSession();
    }
  }

  async checkoutWithRetry(email, maxRetries = 3) {
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await this.processCheckout(email);
        
        if (result.success) {
          return result;
        }

        lastError = result.error;

        // If it's a validation error (not transient), don't retry
        if (result.error.includes('not found') || 
            result.error.includes('Insufficient stock') ||
            result.error.includes('empty')) {
          return result;
        }

        // Wait before retry (exponential backoff)
        if (attempt < maxRetries) {
          const waitTime = Math.pow(2, attempt) * 100; // 200ms, 400ms, 800ms
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }

      } catch (error) {
        lastError = error.message;
        
        if (attempt < maxRetries) {
          const waitTime = Math.pow(2, attempt) * 100;
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
    }

    return {
      success: false,
      message: `Checkout failed after ${maxRetries} attempts`,
      error: lastError
    };
  }

  async getCheckoutSummary(email) {
    const cart = await this.ShoppingCart.findOne({ 
      email, 
      status: 'active' 
    }).populate('items.produk_id');

    if (!cart || cart.items.length === 0) {
      return {
        email,
        items: [],
        total_items: 0,
        total_amount: 0,
        can_checkout: false,
        message: 'Cart is empty'
      };
    }

    const unavailableItems = [];
    
    for (const item of cart.items) {
      if (item.produk_id && item.produk_id.jumlah_stok < item.jumlah_pesanan) {
        unavailableItems.push({
          produk: item.produk,
          requested: item.jumlah_pesanan,
          available: item.produk_id.jumlah_stok
        });
      }
    }

    return {
      email,
      items: cart.items.map(item => ({
        produk: item.produk,
        quantity: item.jumlah_pesanan,
        price: item.harga_satuan,
        subtotal: item.subtotal,
        available_stock: item.produk_id?.jumlah_stok || 0
      })),
      total_items: cart.items.reduce((sum, item) => sum + item.jumlah_pesanan, 0),
      total_amount: cart.items.reduce((sum, item) => sum + item.subtotal, 0),
      can_checkout: unavailableItems.length === 0,
      unavailable_items: unavailableItems
    };
  }
}

module.exports = CheckoutService;
