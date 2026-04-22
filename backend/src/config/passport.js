const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const pool = require('./database');

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback',
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails[0].value;
    const googleId = profile.id;
    const name = profile.displayName;
    const avatarUrl = profile.photos?.[0]?.value || null;

    let result = await pool.query('SELECT * FROM users WHERE google_id = $1', [googleId]);

    if (result.rows.length > 0) {
      return done(null, result.rows[0]);
    }

    result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (result.rows.length > 0) {
      const updated = await pool.query(
        'UPDATE users SET google_id = $1, auth_provider = $2, avatar_url = COALESCE(avatar_url, $3) WHERE id = $4 RETURNING *',
        [googleId, 'google', avatarUrl, result.rows[0].id]
      );
      return done(null, updated.rows[0]);
    }

    const newUser = await pool.query(
      `INSERT INTO users (name, email, google_id, auth_provider, avatar_url, role)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, email, googleId, 'google', avatarUrl, 'user']
    );

    return done(null, newUser.rows[0]);
  } catch (err) {
    return done(err, null);
  }
}));

module.exports = passport;
