/* Paavan Yatra: request a manually issued Razorpay Payment Link. */
'use strict';

window.PY_PAYMENT = {
  async startCheckout(payload) {
    const amount = Number(payload.payNowAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      alert('Please check the booking amount and try again.');
      return;
    }
    const lines = [
      'Hello Paavan Yatra Tours and Travels,',
      '',
      'I would like to request a Razorpay Payment Link for my booking.',
      'Package: ' + (payload.packageName || payload.packageId || ''),
      'Name: ' + (payload.customerName || ''),
      'Phone: ' + (payload.customerPhone || ''),
      'Email: ' + (payload.customerEmail || 'Not provided'),
      'Travel Date: ' + (payload.travelDate || 'Flexible'),
      'Payment: ' + (payload.paymentOption === 'full' ? '100% Full Payment' : '50% Advance'),
      'Amount shown by website calculator: ₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
      'Booking selections: ' + JSON.stringify(payload.selections || {}),
      '',
      'Please confirm availability and the final amount, then share the Razorpay Payment Link.'
    ];
    if (window.PY && typeof window.PY.openWA === 'function') {
      window.PY.openWA(lines.join('\n'));
    } else {
      const number = (window.PY_CONFIG && window.PY_CONFIG.whatsappNumber) || '919324829663';
      window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    }
  }
};
