require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const fs = require('fs');
const path = require('path');
const pool = require('../config/database');

async function migrate() {
  const sqlFile = path.join(__dirname, 'migrations', '001_initial.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');
  try {
    await pool.query(sql);
    console.log('Migrations aplicadas com sucesso.');
  } catch (err) {
    console.error('Erro ao aplicar migrations:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
