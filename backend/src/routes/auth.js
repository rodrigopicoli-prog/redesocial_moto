const express = require('express');
const passport = require('passport');
const router = express.Router();
const { register, login, me, updateProfile, googleCallback, validateRegister, validateLogin } = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/auth');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/me', authMiddleware, me);
router.put('/profile', authMiddleware, updateProfile);

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:3107'}/login?error=google`, session: false }),
  googleCallback
);

module.exports = router;
