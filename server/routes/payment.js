const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const store = require('../db/store');

const router = express.Router();

function getRazorpayClient() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) return null;
  return new Razorpay({ key_id, key_secret });
}

function calculateServerPrice(packageId, selections = {}) {
  const cfg = store.getConfig().packages || {};
  const p = cfg[packageId];
  if (!p || p.status !== 'Confirmed') throw new Error('This package is not available for online payment. Please enquire on WhatsApp.');

  switch (packageId) {
    case 'ganpatipule-ratnagiri': {
      const adults = Number(selections.adults);
      const ages = selections.childAges;
      const rooms = Number(selections.rooms);
      if (!Number.isInteger(adults) || adults < 1 || adults > 30 ||
          !Array.isArray(ages) || ages.length > 10 ||
          ages.some(a => !Number.isInteger(Number(a)) || Number(a) < 0 || Number(a) > 17) ||
          !Number.isInteger(rooms) || rooms < 1 || rooms > 20) throw new Error('Invalid traveller or room details.');
      const half = ages.filter(a => Number(a) >= 5 && Number(a) <= 9).length;
      const full = ages.filter(a => Number(a) >= 10).length;
      const base = p.baseAdult;
      const busUp = selections.upBus === true ? (adults + half + full) * p.upgrades.acBusPerPax : 0;
      const roomRate = Number(selections.upRoom);
      if (![0, 500, 1500].includes(roomRate)) throw new Error('Invalid room upgrade.');
      const vehUp = selections.upVeh === true ? p.upgrades.acVehicle : 0;
      return (adults * base) + (half * base * 0.5) + (full * base) + busUp + (rooms * roomRate) + vehUp;
    }
    case 'konkan-darshan': {
      const cat = selections.category || 'standard';
      const slab = p.sellingSlabs[cat];
      const pax = Number(selections.pax);
      if (!slab || !Number.isInteger(pax) || pax < 2 || pax > 40) throw new Error('Invalid traveller or hotel category.');
      const rate = pax <= 2 ? slab.p2 : pax <= 4 ? slab.p4 : slab.p6;
      const tickets = selections.tickets === true ? pax * p.optionalTicketsPerPerson : 0;
      return (pax * rate) + tickets;
    }
    default:
      throw new Error('Online payment is not enabled for this package yet. Please enquire on WhatsApp.');
  }
}

router.post('/create-order', async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) return res.status(503).json({ error: 'Razorpay credentials are not configured on the server.' });
    const { packageId, customerName, customerPhone, customerEmail, travelDate, paymentOption, selections } = req.body || {};
    if (!packageId || typeof customerName !== 'string' || !customerName.trim() ||
        typeof customerPhone !== 'string' || !customerPhone.trim()) {
      return res.status(400).json({ error: 'Please provide your name, phone number and package.' });
    }

    const finalTotal = calculateServerPrice(packageId, selections || {});
    const opt = paymentOption === 'full' ? 'full' : 'advance';
    const payNow = opt === 'full' ? finalTotal : Math.round(finalTotal * 50) / 100;
    const amountPaise = Math.round(payNow * 100);
    const bookingId = 'PY-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const order = await rzp.orders.create({
      amount: amountPaise, currency: 'INR', receipt: bookingId,
      notes: { packageId, paymentOption: opt, customerPhone: customerPhone.trim() }
    });

    await store.addBooking({
      bookingId, customerName: customerName.trim(), customerPhone: customerPhone.trim(),
      customerEmail: typeof customerEmail === 'string' ? customerEmail.trim() : '',
      packageId, packageName: packageId, travelDate: travelDate || '',
      selections: selections || {}, finalPackageAmount: finalTotal, paymentOption: opt,
      amountPaid: 0, expectedPayNow: payNow, remainingBalance: finalTotal,
      razorpayOrderId: order.id, razorpayPaymentId: null,
      paymentStatus: 'Pending', bookingStatus: 'Pending Payment',
      createdAt: new Date().toISOString()
    });

    res.json({ keyId: process.env.RAZORPAY_KEY_ID, orderId: order.id, bookingId, amountPaise, finalTotal, payNow, remainingBalance: finalTotal - payNow });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Order creation failed' });
  }
});

router.post('/verify-payment', async (req, res) => {
  try {
    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    const secret = process.env.RAZORPAY_KEY_SECRET;
    const rzp = getRazorpayClient();
    if (!secret || !rzp) return res.status(503).json({ error: 'Razorpay credentials are not configured.' });
    const booking = await store.findBookingById(bookingId);
    if (!booking || booking.razorpayOrderId !== razorpay_order_id) return res.status(404).json({ error: 'Booking/order not found.' });

    if (booking.paymentStatus === 'Partially Paid' || booking.paymentStatus === 'Fully Paid') {
      return res.json({ verified: true, duplicate: true, bookingId: booking.bookingId, amountPaid: booking.amountPaid, remainingBalance: booking.remainingBalance });
    }

    const expectedSig = crypto.createHmac('sha256', secret).update(razorpay_order_id + '|' + razorpay_payment_id).digest('hex');
    const sigBuf = Buffer.from(String(razorpay_signature || ''), 'hex');
    const expectedBuf = Buffer.from(expectedSig, 'hex');
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return res.status(400).json({ verified: false, error: 'Invalid payment signature.' });
    }

    const payment = await rzp.payments.fetch(razorpay_payment_id);
    if (payment.order_id !== booking.razorpayOrderId || payment.amount !== Math.round(booking.expectedPayNow * 100) ||
        payment.currency !== 'INR' || !['captured', 'authorized'].includes(payment.status)) {
      return res.status(400).json({ verified: false, error: 'Payment amount or status does not match this booking.' });
    }
    if (payment.status !== 'captured') return res.status(409).json({ verified: false, error: 'Payment is not captured yet.' });

    const paid = payment.amount / 100;
    const remaining = Math.max(0, Math.round((booking.finalPackageAmount - paid) * 100) / 100);
    const status = remaining > 0 ? 'Partially Paid' : 'Fully Paid';
    await store.updateBooking(booking.bookingId, {
      razorpayPaymentId: razorpay_payment_id, amountPaid: paid, remainingBalance: remaining,
      paymentStatus: status, bookingStatus: 'Payment Verified (Awaiting Supplier Confirmation)'
    });
    res.json({ verified: true, bookingId: booking.bookingId, amountPaid: paid, remainingBalance: remaining, paymentStatus: status });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Payment verification failed.' });
  }
});

router.post('/webhook', async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const sig = req.headers['x-razorpay-signature'];
    if (!webhookSecret || !sig) return res.status(400).send('Webhook secret or signature missing');
    const expected = crypto.createHmac('sha256', webhookSecret).update(req.rawBody || Buffer.alloc(0)).digest('hex');
    const a = Buffer.from(String(sig), 'hex'), b = Buffer.from(expected, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).send('Invalid webhook signature');
    const event = JSON.parse((req.rawBody || Buffer.alloc(0)).toString('utf8'));
    const entity = event.payload && event.payload.payment && event.payload.payment.entity;
    if (!entity) return res.json({ ok: true });
    const booking = await store.findBookingByOrderId(entity.order_id);
    if (!booking) return res.json({ ok: true });
    if (event.event === 'payment.captured' && booking.paymentStatus === 'Pending' &&
        entity.amount === Math.round(booking.expectedPayNow * 100) && entity.currency === 'INR') {
      const paid = entity.amount / 100;
      const remaining = Math.max(0, booking.finalPackageAmount - paid);
      await store.updateBooking(booking.bookingId, {
        razorpayPaymentId: entity.id, amountPaid: paid, remainingBalance: remaining,
        paymentStatus: remaining > 0 ? 'Partially Paid' : 'Fully Paid',
        bookingStatus: 'Payment Captured via Webhook'
      });
    } else if (event.event === 'payment.failed' && booking.paymentStatus === 'Pending') {
      await store.updateBooking(booking.bookingId, { paymentStatus: 'Failed', bookingStatus: 'Payment Failed' });
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).send('Webhook processing failed');
  }
});

module.exports = router;
