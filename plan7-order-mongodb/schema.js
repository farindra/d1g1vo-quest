const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  produk: {
    type: String,
    required: true,
    trim: true
  },
  produk_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    index: true
  },
  jumlah_pesanan: {
    type: Number,
    required: true,
    min: 1
  },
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
  tanggal_order: {
    type: Date,
    default: Date.now,
    index: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
    index: true
  },
  total_harga: {
    type: Number,
    required: true,
    min: 0
  }
}, {
  timestamps: true,
  collection: 'orders'
});

// Compound Indexes
orderSchema.index({ email: 1, tanggal_order: -1 });
orderSchema.index({ status: 1, tanggal_order: -1 });
orderSchema.index({ produk_id: 1, status: 1 });

// Virtual for order age
orderSchema.virtual('order_age_days').get(function() {
  const now = new Date();
  const diffTime = Math.abs(now - this.tanggal_order);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Methods
orderSchema.methods.cancel = async function() {
  if (this.status === 'delivered' || this.status === 'cancelled') {
    throw new Error('Cannot cancel this order');
  }
  this.status = 'cancelled';
  return this.save();
};

orderSchema.methods.updateStatus = async function(newStatus) {
  const validTransitions = {
    'pending': ['processing', 'cancelled'],
    'processing': ['shipped', 'cancelled'],
    'shipped': ['delivered'],
    'delivered': [],
    'cancelled': []
  };

  if (!validTransitions[this.status].includes(newStatus)) {
    throw new Error(`Invalid status transition from ${this.status} to ${newStatus}`);
  }

  this.status = newStatus;
  return this.save();
};

// Statics
orderSchema.statics.getOrdersByEmail = function(email, options = {}) {
  const query = this.find({ email });
  
  if (options.status) {
    query.where('status').equals(options.status);
  }
  
  if (options.startDate) {
    query.where('tanggal_order').gte(options.startDate);
  }
  
  if (options.endDate) {
    query.where('tanggal_order').lte(options.endDate);
  }

  return query.sort({ tanggal_order: -1 }).exec();
};

orderSchema.statics.getOrderStats = async function(email) {
  return this.aggregate([
    { $match: { email } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        total_items: { $sum: '$jumlah_pesanan' },
        total_value: { $sum: '$total_harga' }
      }
    }
  ]);
};

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
