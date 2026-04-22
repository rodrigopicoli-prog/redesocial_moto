require('dotenv').config();
const express = require('express');
const cors = require('cors');
const passport = require('passport');
const path = require('path');

require('./src/config/passport');

const authRoutes = require('./src/routes/auth');
const eventRoutes = require('./src/routes/events');
const bandRoutes = require('./src/routes/bands');
const favoriteRoutes = require('./src/routes/favorites');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 4107;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3107',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bands', bandRoutes);
app.use('/api/events', favoriteRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend rodando na porta ${PORT}`);
});
