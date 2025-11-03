const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Read password from Docker secret
const getPassword = () => {
  const passwordFile = process.env.DB_PASSWORD_FILE;
  if (passwordFile && fs.existsSync(passwordFile)) {
    return fs.readFileSync(passwordFile, 'utf8').trim();
  }
  // Fallback for development
  return process.env.DB_PASSWORD || 'postgres';
};

// PostgreSQL connection pool configuration
const pool = new Pool({
  user: process.env.DB_USER || 'admin',
  password: getPassword(),
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'productsdb',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test database connection
pool.on('connect', () => {
  console.log('✓ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client', err);
  process.exit(-1);
});

// Query helper function
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Health check function
const healthCheck = async () => {
  try {
    await pool.query('SELECT 1');
    return { healthy: true, message: 'Database connection is healthy' };
  } catch (error) {
    return { healthy: false, message: error.message };
  }
};

module.exports = {
  pool,
  query,
  healthCheck,
};

