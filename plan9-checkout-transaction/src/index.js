const express = require('express');
const mongoose = require('mongoose');
const CheckoutService = require('./checkoutService');

// Import schemas (assuming they exist from previous plans)
const Product = require('../../plan6-product-mongodb/schema');
const Order = require('../../plan7-order-mongodb/schema');
const ShoppingCart = require('../../plan8-cart-mongodb/schema');

const app = express();
const PORT = process.env.PORT || 3009;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/digivo_quest';

app.use(express.json());

// Initialize checkout service
const checkoutService = new CheckoutService(Product, Order, ShoppingCart);

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Get checkout summary
app.get('/api/checkout/summary/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const summary = await checkoutService.getCheckoutSummary(email);
    res.json(summary);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get checkout summary',
      error: error.message
    });
  }
});

// Process checkout
app.post('/api/checkout', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const result = await checkoutService.checkoutWithRetry(email);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Checkout process failed',
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Checkout service running on port ${PORT}`);
});

module.exports = app;
