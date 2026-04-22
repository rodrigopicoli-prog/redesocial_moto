const { body, validationResult } = require('express-validator');
const authService = require('../services/authService');
const { generateToken } = require('../utils/jwt');
const pool = require('../config/database');

const validateRegister = [
  body('name').trim().notEmpty().withMessage('Nome é obrigatório.'),
  body('email').isEmail().withMessage('E-mail inválido.'),
  body('password').isLength({ min: 6 }).withMessage('Senha deve ter no mínimo 6 caracteres.'),
];

const validateLogin = [
  body('email').isEmail().withMessage('E-mail inválido.'),
  body('password').notEmpty().withMessage('Senha é obrigatória.'),
];

async function register(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getMe(req.user.id);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { name, phone, city, state, profile_type, bio } = req.body;
    const result = await pool.query(
      `UPDATE users SET name=$1, phone=$2, city=$3, state=$4, profile_type=$5, bio=$6
       WHERE id=$7
       RETURNING id, name, email, phone, city, state, profile_type, avatar_url, bio, role, auth_provider`,
      [name, phone || null, city || null, state || null, profile_type || 'motociclista', bio || null, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

function googleCallback(req, res) {
  const token = generateToken({ id: req.user.id, role: req.user.role });
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3107';
  res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
}

module.exports = { register, login, me, updateProfile, googleCallback, validateRegister, validateLogin };
