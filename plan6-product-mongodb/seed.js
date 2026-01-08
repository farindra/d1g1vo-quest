const mongoose = require('mongoose');
const Product = require('./schema');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/digivo_quest';

async function seedProducts() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});

    const products = [
      { produk: 'Laptop Gaming', jumlah_stok: 50, total_terjual: 120 },
      { produk: 'Mouse Wireless', jumlah_stok: 200, total_terjual: 450 },
      { produk: 'Keyboard Mechanical', jumlah_stok: 80, total_terjual: 200 },
      { produk: 'Monitor 27"', jumlah_stok: 30, total_terjual: 85 },
      { produk: 'Headset Gaming', jumlah_stok: 150, total_terjual: 320 },
      { produk: 'Webcam HD', jumlah_stok: 60, total_terjual: 140 },
      { produk: 'SSD 1TB', jumlah_stok: 100, total_terjual: 250 },
      { produk: 'RAM 16GB', jumlah_stok: 120, total_terjual: 300 },
      { produk: 'Graphics Card', jumlah_stok: 25, total_terjual: 60 },
      { produk: 'USB Hub', jumlah_stok: 180, total_terjual: 500 }
    ];

    const result = await Product.insertMany(products);
    console.log(`${result.length} products seeded successfully`);

    // Display statistics
    const totalStock = await Product.aggregate([
      { $group: { _id: null, total: { $sum: '$jumlah_stok' } } }
    ]);
    const totalSold = await Product.aggregate([
      { $group: { _id: null, total: { $sum: '$total_terjual' } } }
    ]);

    console.log('\nStatistics:');
    console.log('Total Stock:', totalStock[0]?.total || 0);
    console.log('Total Sold:', totalSold[0]?.total || 0);

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seedProducts();
}

module.exports = seedProducts;
