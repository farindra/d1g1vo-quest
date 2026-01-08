const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  produk: {
    type: String,
    required: true,
    trim: true
  },
  produk_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  jumlah_pesanan: {
    type: Number,
    required: true,
    min: 1
  },
  harga_satuan: {
    type: Number,
    required: true,
    min: 0
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  }
});

const shoppingCartSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    index: true,
    validate: {
      validator: function(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: 'Invalid email format'
    }
  },
  items: [cartItemSchema],
  tanggal_add_to_cart: {
    type: Date,
    default: Date.now,
    index: true
  },
  last_updated: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'checkout', 'abandoned'],
    default: 'active',
    index: true
  }
}, {
  timestamps: true,
  collection: 'shopping_carts'
});

// Indexes
shoppingCartSchema.index({ email: 1, status: 1 });
shoppingCartSchema.index({ 'items.produk_id': 1 });
shoppingCartSchema.index({ last_updated: 1 });

// Virtuals
shoppingCartSchema.virtual('total_items').get(function() {
  return this.items.reduce((sum, item) => sum + item.jumlah_pesanan, 0);
});

shoppingCartSchema.virtual('total_harga').get(function() {
  return this.items.reduce((sum, item) => sum + item.subtotal, 0);
});

// Pre-save middleware to update last_updated
shoppingCartSchema.pre('save', function(next) {
  this.last_updated = new Date();
  next();
});

// Methods
shoppingCartSchema.methods.addItem = async function(productData) {
  const existingItem = this.items.find(
    item => item.produk_id.toString() === productData.produk_id.toString()
  );

  if (existingItem) {
    existingItem.jumlah_pesanan += productData.jumlah_pesanan;
    existingItem.subtotal = existingItem.jumlah_pesanan * existingItem.harga_satuan;
  } else {
    this.items.push({
      produk: productData.produk,
      produk_id: productData.produk_id,
      jumlah_pesanan: productData.jumlah_pesanan,
      harga_satuan: productData.harga_satuan,
      subtotal: productData.jumlah_pesanan * productData.harga_satuan
    });
  }

  return this.save();
};

shoppingCartSchema.methods.removeItem = async function(produk_id) {
  this.items = this.items.filter(
    item => item.produk_id.toString() !== produk_id.toString()
  );
  return this.save();
};

shoppingCartSchema.methods.updateItemQuantity = async function(produk_id, quantity) {
  const item = this.items.find(
    item => item.produk_id.toString() === produk_id.toString()
  );

  if (!item) {
    throw new Error('Item not found in cart');
  }

  if (quantity <= 0) {
    return this.removeItem(produk_id);
  }

  item.jumlah_pesanan = quantity;
  item.subtotal = quantity * item.harga_satuan;

  return this.save();
};

shoppingCartSchema.methods.clearCart = async function() {
  this.items = [];
  return this.save();
};

// Statics
shoppingCartSchema.statics.getOrCreateCart = async function(email) {
  let cart = await this.findOne({ email, status: 'active' });
  
  if (!cart) {
    cart = await this.create({
      email,
      items: [],
      status: 'active'
    });
  }

  return cart;
};

shoppingCartSchema.statics.getAbandonedCarts = function(daysOld = 7) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);

  return this.find({
    status: 'active',
    last_updated: { $lte: cutoffDate },
    items: { $exists: true, $ne: [] }
  }).exec();
};

const ShoppingCart = mongoose.model('ShoppingCart', shoppingCartSchema);

module.exports = ShoppingCart;
