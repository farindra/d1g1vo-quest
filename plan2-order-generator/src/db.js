const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'digivo_quest',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool;

async function getConnection() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
}

async function createOrderTable() {
  const connection = await getConnection();
  
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      produk_id INT NOT NULL,
      nama_produk VARCHAR(255) NOT NULL,
      harga INT NOT NULL,
      kode_unik INT NOT NULL,
      status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
      tanggal TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_kode (kode_unik),
      INDEX idx_produk_id (produk_id),
      INDEX idx_tanggal (tanggal)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;
  
  await connection.execute(createTableQuery);
  console.log('Table orders created or already exists');
}

module.exports = {
  getConnection,
  createOrderTable
};
