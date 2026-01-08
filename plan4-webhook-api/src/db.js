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

async function initDatabase() {
  const connection = await getConnection();

  // Webhook subscriptions table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS webhook_subscriptions (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      url VARCHAR(500) NOT NULL,
      event_type VARCHAR(100) NOT NULL,
      description TEXT,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_event_type (event_type),
      INDEX idx_is_active (is_active)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Webhook logs table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS webhook_logs (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      subscription_id BIGINT UNSIGNED NOT NULL,
      event_type VARCHAR(100) NOT NULL,
      payload JSON NOT NULL,
      status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
      retry_count INT DEFAULT 0,
      last_error TEXT,
      response_code INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      next_retry_at TIMESTAMP NULL,
      FOREIGN KEY (subscription_id) REFERENCES webhook_subscriptions(id) ON DELETE CASCADE,
      INDEX idx_status (status),
      INDEX idx_retry (status, retry_count, next_retry_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  console.log('Webhook database initialized');
}

module.exports = { getConnection, initDatabase };
