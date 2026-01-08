const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  produk: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  jumlah_stok: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  total_terjual: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  }
}, {
  timestamps: true,
  collection: 'products'
});

// Indexes
productSchema.index({ produk: 1 });
productSchema.index({ jumlah_stok: 1 });
productSchema.index({ total_terjual: -1 }); // Descending for top products
productSchema.index({ createdAt: -1 });

// Virtual for availability status
productSchema.virtual('is_available').get(function() {
  return this.jumlah_stok > 0;
});

// Methods
productSchema.methods.reduceStock = async function(quantity) {
  if (this.jumlah_stok < quantity) {
    throw new Error('Insufficient stock');
  }
  this.jumlah_stok -= quantity;
  this.total_terjual += quantity;
  return this.save();
};

productSchema.methods.addStock = async function(quantity) {
  this.jumlah_stok += quantity;
  return this.save();
};

// Statics
productSchema.statics.getTopProducts = function(limit = 10) {
  return this.find()
    .sort({ total_terjual: -1 })
    .limit(limit)
    .exec();
};

productSchema.statics.getLowStockProducts = function(threshold = 10) {
  return this.find({ jumlah_stok: { $lte: threshold } })
    .sort({ jumlah_stok: 1 })
    .exec();
};

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
