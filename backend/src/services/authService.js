const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { generateToken } = require('../utils/jwt');

async function register({ name, email, password }) {
  const exists = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (exists.rows.length > 0) throw { status: 409, message: 'E-mail já cadastrado.' };

  const hash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, auth_provider, role)
     VALUES ($1, $2, $3, 'local', 'user') RETURNING id, name, email, role, avatar_url, created_at`,
    [name, email, hash]
  );
  const user = result.rows[0];
  const token = generateToken({ id: user.id, role: user.role });
  return { user, token };
}

async function login({ email, password }) {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  if (result.rows.length === 0) throw { status: 401, message: 'Credenciais inválidas.' };

  const user = result.rows[0];
  if (!user.password_hash) throw { status: 401, message: 'Use o login com Google para esta conta.' };

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw { status: 401, message: 'Credenciais inválidas.' };

  const token = generateToken({ id: user.id, role: user.role });
  const { password_hash, ...safeUser } = user;
  return { user: safeUser, token };
}

async function getMe(userId) {
  const result = await pool.query(
    'SELECT id, name, email, phone, city, state, profile_type, avatar_url, bio, role, auth_provider, created_at FROM users WHERE id = $1',
    [userId]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'Usuário não encontrado.' };
  return result.rows[0];
}

module.exports = { register, login, getMe };
