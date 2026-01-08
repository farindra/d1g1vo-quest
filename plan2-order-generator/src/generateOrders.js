const { getConnection, createOrderTable } = require('./db');

// Fungsi untuk generate kode unik
function generateUniqueCode() {
  return Math.floor(Math.random() * 10) + 1; // 1-10
}

// Fungsi untuk cek apakah kode unik sudah ada
async function isCodeUnique(connection, kodeUnik) {
  const [rows] = await connection.execute(
    'SELECT id FROM orders WHERE kode_unik = ?',
    [kodeUnik]
  );
  return rows.length === 0;
}

// Fungsi untuk generate kode unik yang benar-benar unik
async function generateAndCheckUniqueCode(connection, maxAttempts = 100) {
  let attempts = 0;
  
  while (attempts < maxAttempts) {
    const kodeUnik = generateUniqueCode();
    const isUnique = await isCodeUnique(connection, kodeUnik);
    
    if (isUnique) {
      return kodeUnik;
    }
    
    attempts++;
  }
  
  throw new Error('Failed to generate unique code after maximum attempts');
}

// Fungsi untuk insert order
async function insertOrder(connection, orderData) {
  const query = `
    INSERT INTO orders (produk_id, nama_produk, harga, kode_unik, status, tanggal)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  const [result] = await connection.execute(query, [
    orderData.produk_id,
    orderData.nama_produk,
    orderData.harga,
    orderData.kode_unik,
    orderData.status,
    orderData.tanggal
  ]);
  
  return result.insertId;
}

// Fungsi utama untuk generate 50 transaksi
async function generateOrders(count = 50) {
  const connection = await getConnection();
  
  try {
    await createOrderTable();
    
    const products = [
      { id: 1, nama: 'Product A' },
      { id: 2, nama: 'Product B' },
      { id: 3, nama: 'Product C' },
      { id: 4, nama: 'Product D' },
      { id: 5, nama: 'Product E' }
    ];
    
    const statuses = ['pending', 'paid', 'cancelled'];
    const harga = 299000; // 299 ribu
    
    console.log(`Generating ${count} orders...`);
    
    for (let i = 0; i < count; i++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const kodeUnik = await generateAndCheckUniqueCode(connection);
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      
      // Generate random date in the last 30 days
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      const orderData = {
        produk_id: product.id,
        nama_produk: product.nama,
        harga: harga,
        kode_unik: kodeUnik,
        status: status,
        tanggal: date.toISOString().slice(0, 19).replace('T', ' ')
      };
      
      const orderId = await insertOrder(connection, orderData);
      console.log(`Order ${i + 1}/${count} created - ID: ${orderId}, Kode Unik: ${kodeUnik}`);
    }
    
    console.log('\nAll orders generated successfully!');
    
    // Display summary
    const [summary] = await connection.execute(`
      SELECT 
        COUNT(*) as total_orders,
        COUNT(DISTINCT kode_unik) as unique_codes,
        MIN(kode_unik) as min_code,
        MAX(kode_unik) as max_code
      FROM orders
    `);
    
    console.log('\nSummary:');
    console.log(summary[0]);
    
  } catch (error) {
    console.error('Error generating orders:', error);
    throw error;
  }
}

// Run if executed directly
if (require.main === module) {
  generateOrders(50)
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = { generateOrders, generateUniqueCode, generateAndCheckUniqueCode };
