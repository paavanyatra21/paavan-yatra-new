require('dotenv').config();
const express = require('express');
const cors = require('cors');

const paymentRoutes = require('./routes/payment');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN ? [process.env.FRONTEND_ORIGIN, 'http://localhost:5500', 'http://127.0.0.1:5500'] : '*'
}));

// Webhook requires raw body before express.json()
app.use('/api/webhook', paymentRoutes);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'Paavan Yatra Backend',
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && !process.env.RAZORPAY_KEY_ID.includes('your_key_id'))
  });
});

app.use('/api', paymentRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`Paavan Yatra backend listening on port ${PORT}`);
});
