require('dotenv').config();
const express = require('express');
const cors = require('cors');
const store = require('./db/store');
const paymentRoutes = require('./routes/payment');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 4000;
const allowedOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map(v => v.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) ||
        origin === 'http://localhost:5500' || origin === 'http://127.0.0.1:5500') return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  }
}));

app.use(express.json({
  verify(req, res, buf) {
    if (req.originalUrl === '/api/webhook') req.rawBody = Buffer.from(buf);
  }
}));

app.get('/api/health', async (req, res) => {
  try {
    await store.init();
    res.json({ ok: true, service: 'Paavan Yatra Backend', database: 'connected', razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) });
  } catch (err) {
    res.status(503).json({ ok: false, service: 'Paavan Yatra Backend', database: 'unavailable' });
  }
});

app.use('/api', paymentRoutes);
app.use('/api/admin', adminRoutes);

store.init().then(() => {
  app.listen(PORT, () => console.log(`Paavan Yatra backend listening on port ${PORT}`));
}).catch(err => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
