const express = require('express');
const jwt = require('jsonwebtoken');
const Razorpay = require('razorpay');
const auth = require('../middleware/auth');
const store = require('../db/store');

const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const validUser = process.env.ADMIN_USERNAME;
  const validPass = process.env.ADMIN_PASSWORD;
  const secret = process.env.JWT_SECRET;
  if (!validUser || !validPass || !secret || secret.length < 32) {
    return res.status(503).json({ error: 'Admin credentials are not securely configured on the server.' });
  }
  if (typeof username !== 'string' || typeof password !== 'string' ||
      username !== validUser || password !== validPass) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ role: 'admin', username }, secret, { expiresIn: '12h' });
  res.json({ token });
});

router.get('/dashboard', auth, async (req, res) => {
  try {
    const q = String(req.query.q || '').toLowerCase().trim();
    const all = await store.getBookings();
    const metrics = {
      totalReceived: all.reduce((s, b) => s + (b.amountPaid || 0), 0),
      advancePayments: all.filter(b => b.paymentStatus === 'Partially Paid').reduce((s, b) => s + (b.amountPaid || 0), 0),
      fullPayments: all.filter(b => b.paymentStatus === 'Fully Paid').reduce((s, b) => s + (b.amountPaid || 0), 0),
      outstandingBalances: all.filter(b => b.paymentStatus === 'Partially Paid').reduce((s, b) => s + (b.remainingBalance || 0), 0),
      failedCount: all.filter(b => b.paymentStatus === 'Failed').length,
      refundCount: all.filter(b => b.paymentStatus === 'Refunded' || b.paymentStatus === 'Refund Initiated').length
    };
    const bookings = q ? all.filter(b =>
      (b.customerName || '').toLowerCase().includes(q) ||
      (b.bookingId || '').toLowerCase().includes(q) ||
      (b.razorpayPaymentId || '').toLowerCase().includes(q)
    ) : all;
    res.json({ metrics, bookings });
  } catch (err) { res.status(500).json({ error: 'Could not load bookings.' }); }
});

router.post('/bookings/:id/balance-link', auth, async (req, res) => {
  try {
    const booking = await store.findBookingById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (!booking.remainingBalance || booking.remainingBalance <= 0) return res.status(400).json({ error: 'No remaining balance due' });
    const key_id = process.env.RAZORPAY_KEY_ID, key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!key_id || !key_secret) return res.status(503).json({ error: 'Razorpay keys not configured' });
    const rzp = new Razorpay({ key_id, key_secret });
    const link = await rzp.paymentLink.create({
      amount: Math.round(booking.remainingBalance * 100), currency: 'INR',
      description: `Remaining balance for ${booking.packageName} (${booking.bookingId})`,
      customer: { name: booking.customerName, contact: booking.customerPhone, email: booking.customerEmail || undefined }
    });
    await store.updateBooking(booking.bookingId, { balancePaymentLink: link.short_url });
    res.json({ shortUrl: link.short_url });
  } catch (err) { res.status(500).json({ error: 'Could not create balance payment link.' }); }
});

router.patch('/bookings/:id/status', auth, async (req, res) => {
  try {
    const { paymentStatus, bookingStatus } = req.body || {};
    const updated = await store.updateBooking(req.params.id, {
      ...(paymentStatus ? { paymentStatus } : {}),
      ...(bookingStatus ? { bookingStatus } : {})
    });
    if (!updated) return res.status(404).json({ error: 'Booking not found' });
    res.json({ booking: updated });
  } catch (err) { res.status(500).json({ error: 'Could not update booking.' }); }
});

router.get('/config', auth, (req, res) => res.json(store.getConfig()));
router.put('/config', auth, (req, res) => {
  store.saveConfig(req.body);
  res.json({ saved: true });
});

module.exports = router;
