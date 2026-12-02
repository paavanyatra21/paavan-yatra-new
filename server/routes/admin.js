const express = require('express');
const jwt = require('jsonwebtoken');
const Razorpay = require('razorpay');
const auth = require('../middleware/auth');
const store = require('../db/store');

const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const validUser = process.env.ADMIN_USERNAME || 'admin';
  const validPass = process.env.ADMIN_PASSWORD || 'paavanyatra2026';

  if (username !== validUser || password !== validPass) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const secret = process.env.JWT_SECRET || 'dev_insecure_change_me';
  const token = jwt.sign({ role: 'admin', username }, secret, { expiresIn: '12h' });
  res.json({ token });
});

router.get('/dashboard', auth, (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  const all = store.getBookings();

  const metrics = {
    totalReceived: all.reduce((s, b) => s + (b.amountPaid || 0), 0),
    advancePayments: all.filter(b => b.paymentStatus === 'Partially Paid').reduce((s, b) => s + (b.amountPaid || 0), 0),
    fullPayments: all.filter(b => b.paymentStatus === 'Fully Paid').reduce((s, b) => s + (b.amountPaid || 0), 0),
    outstandingBalances: all.filter(b => b.paymentStatus === 'Partially Paid').reduce((s, b) => s + (b.remainingBalance || 0), 0),
    failedCount: all.filter(b => b.paymentStatus === 'Failed').length,
    refundCount: all.filter(b => b.paymentStatus === 'Refunded' || b.paymentStatus === 'Refund Initiated').length
  };

  const bookings = q
    ? all.filter(b =>
        (b.customerName || '').toLowerCase().includes(q) ||
        (b.bookingId || '').toLowerCase().includes(q) ||
        (b.razorpayPaymentId || '').toLowerCase().includes(q)
      )
    : all;

  res.json({ metrics, bookings });
});

router.post('/bookings/:id/balance-link', auth, async (req, res) => {
  const booking = store.findBookingById(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (!booking.remainingBalance || booking.remainingBalance <= 0) {
    return res.status(400).json({ error: 'No remaining balance due' });
  }

  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret || key_id.includes('your_key_id')) {
    return res.status(503).json({ error: 'Razorpay keys not configured' });
  }

  try {
    const rzp = new Razorpay({ key_id, key_secret });
    const link = await rzp.paymentLink.create({
      amount: Math.round(booking.remainingBalance * 100),
      currency: 'INR',
      description: `Remaining 50% balance for ${booking.packageName} (${booking.bookingId})`,
      customer: {
        name: booking.customerName,
        contact: booking.customerPhone,
        email: booking.customerEmail || undefined
      }
    });
    store.updateBooking(booking.bookingId, { balancePaymentLink: link.short_url });
    res.json({ shortUrl: link.short_url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/bookings/:id/status', auth, (req, res) => {
  const { paymentStatus, bookingStatus } = req.body || {};
  const updated = store.updateBooking(req.params.id, {
    ...(paymentStatus ? { paymentStatus } : {}),
    ...(bookingStatus ? { bookingStatus } : {})
  });
  if (!updated) return res.status(404).json({ error: 'Booking not found' });
  res.json({ booking: updated });
});

router.get('/config', auth, (req, res) => {
  res.json(store.getConfig());
});

router.put('/config', auth, (req, res) => {
  store.saveConfig(req.body);
  res.json({ saved: true });
});

module.exports = router;
