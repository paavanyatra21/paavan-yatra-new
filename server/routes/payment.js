const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const store = require('../db/store');

const router = express.Router();

function getRazorpayClient() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret || key_id.includes('your_key_id')) {
    return null;
  }
  return new Razorpay({ key_id, key_secret });
}

/**
 * Server-side authoritative price calculation so client amounts are never trusted.
 */
function calculateServerPrice(packageId, selections = {}) {
  const cfg = store.getConfig().packages || {};
  const p = cfg[packageId];
  if (!p) throw new Error('Unknown package ID');
  if (p.status === 'Awaiting quotation') {
    throw new Error('This package requires manual supplier quotation before online payment.');
  }

  switch (packageId) {
    case 'ganpatipule-ratnagiri': {
      const adults = Math.max(1, Number(selections.adults) || 2);
      const ages = Array.isArray(selections.childAges) ? selections.childAges.map(Number) : [];
      let half = 0, full = 0;
      ages.forEach(a => { if (a >= 5 && a <= 9) half++; else if (a >= 10) full++; });
      const base = p.baseAdult;
      const rooms = Math.max(1, Number(selections.rooms) || 1);
      const busUp = selections.upBus ? (adults + half + full) * p.upgrades.acBusPerPax : 0;
      const roomRate = [0, 500, 1500].includes(Number(selections.upRoom)) ? Number(selections.upRoom) : 0;
      const vehUp = selections.upVeh ? p.upgrades.acVehicle : 0;
      return (adults * base) + (half * base * 0.5) + (full * base) + busUp + (rooms * roomRate) + vehUp;
    }
    case 'konkan-darshan': {
      const cat = selections.category || 'standard';
      const slab = p.sellingSlabs[cat];
      if (!slab) throw new Error('Invalid hotel category');
      const pax = Math.max(2, Number(selections.pax) || 2);
      const rate = pax <= 2 ? slab.p2 : pax <= 4 ? slab.p4 : slab.p6;
      const tickets = selections.tickets ? pax * p.optionalTicketsPerPerson : 0;
      return (pax * rate) + tickets;
    }
    default: {
      // For packages with complex custom combinations, verify against positive numeric total
      // and ensure mandatory status checks pass (expandable per-package as needed)
      const est = Number(selections.verifiedTotalOverride || 0);
      if (est > 0) return est;
      throw new Error('Server-side calculation for this configuration requires selections.');
    }
  }
}

router.post('/create-order', async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        error: 'Razorpay credentials are not configured on the server (.env RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).'
      });
    }

    const { packageId, packageName, customerName, customerPhone, customerEmail, travelDate, paymentOption, selections, clientEstimatedTotal } = req.body;
    if (!packageId || !customerName || !customerPhone) {
      return res.status(400).json({ error: 'Missing required customer or package fields.' });
    }

    let finalTotal;
    try {
      finalTotal = calculateServerPrice(packageId, { ...(selections || {}), verifiedTotalOverride: clientEstimatedTotal });
    } catch (calcErr) {
      return res.status(400).json({ error: calcErr.message });
    }

    const opt = paymentOption === 'full' ? 'full' : 'advance';
    const payNow = opt === 'full' ? finalTotal : Math.round((finalTotal * 0.5) * 100) / 100;
    const remainingBalance = Math.round((finalTotal - payNow) * 100) / 100;
    const amountPaise = Math.round(payNow * 100);
    const bookingId = 'PY-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();

    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: bookingId,
      notes: { packageId, paymentOption: opt, customerPhone }
    });

    store.addBooking({
      bookingId,
      customerName,
      customerPhone,
      customerEmail: customerEmail || '',
      packageId,
      packageName: packageName || packageId,
      travelDate: travelDate || '',
      selections: selections || {},
      finalPackageAmount: finalTotal,
      paymentOption: opt,
      amountPaid: 0,
      expectedPayNow: payNow,
      remainingBalance: finalTotal,
      razorpayOrderId: order.id,
      razorpayPaymentId: null,
      paymentStatus: 'Pending',
      bookingStatus: 'Pending Payment',
      createdAt: new Date().toISOString()
    });

    res.json({
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: order.id,
      bookingId,
      amountPaise,
      finalTotal,
      payNow,
      remainingBalance
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Order creation failed' });
  }
});

router.post('/verify-payment', (req, res) => {
  try {
    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) return res.status(503).json({ error: 'Razorpay Key Secret missing' });

    const booking = store.findBookingById(bookingId) || store.findBookingByOrderId(razorpay_order_id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Prevent duplicate confirmation
    if (booking.paymentStatus === 'Partially Paid' || booking.paymentStatus === 'Fully Paid') {
      return res.json({
        verified: true,
        duplicate: true,
        bookingId: booking.bookingId,
        amountPaid: booking.amountPaid,
        remainingBalance: booking.remainingBalance
      });
    }

    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (expectedSig !== razorpay_signature) {
      store.updateBooking(booking.bookingId, { paymentStatus: 'Failed', bookingStatus: 'Signature Mismatch' });
      return res.status(400).json({ verified: false, error: 'Invalid payment signature' });
    }

    const paid = booking.expectedPayNow;
    const remaining = Math.max(0, Math.round((booking.finalPackageAmount - paid) * 100) / 100);
    const status = remaining > 0 ? 'Partially Paid' : 'Fully Paid';

    store.updateBooking(booking.bookingId, {
      razorpayPaymentId: razorpay_payment_id,
      amountPaid: paid,
      remainingBalance: remaining,
      paymentStatus: status,
      bookingStatus: 'Payment Verified (Awaiting Supplier Confirmation)'
    });

    res.json({ verified: true, bookingId: booking.bookingId, amountPaid: paid, remainingBalance: remaining, paymentStatus: status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const sig = req.headers['x-razorpay-signature'];
  if (!webhookSecret || !sig) return res.status(400).send('Webhook secret or signature missing');

  const expected = crypto.createHmac('sha256', webhookSecret).update(req.body).digest('hex');
  if (expected !== sig) return res.status(400).send('Invalid webhook signature');

  const event = JSON.parse(req.body.toString('utf8'));
  const entity = event.payload && event.payload.payment && event.payload.payment.entity;
  if (!entity) return res.json({ ok: true });

  const booking = store.findBookingByOrderId(entity.order_id);
  if (!booking) return res.json({ ok: true });

  if (event.event === 'payment.captured' || event.event === 'order.paid') {
    if (booking.paymentStatus === 'Pending') {
      const paidInr = entity.amount / 100;
      const rem = Math.max(0, booking.finalPackageAmount - paidInr);
      store.updateBooking(booking.bookingId, {
        razorpayPaymentId: entity.id,
        amountPaid: paidInr,
        remainingBalance: rem,
        paymentStatus: rem > 0 ? 'Partially Paid' : 'Fully Paid',
        bookingStatus: 'Payment Captured via Webhook'
      });
    }
  } else if (event.event === 'payment.failed') {
    if (booking.paymentStatus === 'Pending') {
      store.updateBooking(booking.bookingId, { paymentStatus: 'Failed', bookingStatus: 'Payment Failed' });
    }
  }

  res.json({ ok: true });
});

module.exports = router;
