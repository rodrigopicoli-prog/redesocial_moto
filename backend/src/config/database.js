const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5437'),
  database: process.env.DB_NAME || 'redesocial_moto',
  user: process.env.DB_USER || 'moto_user',
  password: process.env.DB_PASSWORD || 'moto_pass',
});

pool.on('error', (err) => {
  console.error('Erro inesperado no pool do banco:', err);
});

module.exports = pool;
