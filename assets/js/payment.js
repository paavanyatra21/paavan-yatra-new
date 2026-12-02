/* ==========================================================================
   PAAVAN YATRA — RAZORPAY STANDARD CHECKOUT CLIENT
   Never trusts frontend amounts; backend recalculates & verifies signature.
   ========================================================================== */
'use strict';

window.PY_PAYMENT = {
  loadRazorpayScript() {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve(true);
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = () => resolve(true);
      s.onerror = () => reject(new Error('Failed to load Razorpay Checkout SDK'));
      document.body.appendChild(s);
    });
  },

  async startCheckout(payload) {
    const apiBase = (window.PY_CONFIG && window.PY_CONFIG.apiBaseUrl) || '';
    if (!apiBase) {
      alert(
        'Online Razorpay checkout requires your backend server URL to be configured.\n\n' +
        'Your calculated amount is ' + window.PY.inr(payload.payNowAmount) + ' (' +
        (payload.paymentOption === 'full' ? '100% Full Payment' : '50% Advance') + ').\n\n' +
        'Please click "Enquire on WhatsApp" to confirm availability and receive a direct payment link, or configure your backend API URL in Admin Settings.'
      );
      return;
    }

    try {
      await this.loadRazorpayScript();

      const res = await fetch(apiBase.replace(/\/$/, '') + '/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not initiate payment order.');
      }

      const options = {
        key: data.keyId,
        amount: data.amountPaise,
        currency: 'INR',
        name: 'Paavan Yatra Tours and Travels',
        description: payload.packageName + ' (' + (payload.paymentOption === 'full' ? '100% Full Payment' : '50% Advance') + ')',
        image: window.PY.basePrefix() + 'public/images/logo.png',
        order_id: data.orderId,
        prefill: {
          name: payload.customerName || '',
          email: payload.customerEmail || '',
          contact: payload.customerPhone || ''
        },
        notes: {
          bookingId: data.bookingId,
          packageId: payload.packageId
        },
        theme: { color: '#086cb7' },
        handler: async (response) => {
          try {
            const vRes = await fetch(apiBase.replace(/\/$/, '') + '/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                bookingId: data.bookingId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            const vData = await vRes.json();
            if (!vRes.ok || !vData.verified) {
              window.location.href = window.PY.basePrefix() + 'payment-failed.html?reason=' + encodeURIComponent(vData.error || 'Verification failed');
              return;
            }
            const q = new URLSearchParams({
              bookingId: vData.bookingId,
              paymentId: response.razorpay_payment_id,
              pkg: payload.packageName,
              paid: String(vData.amountPaid),
              balance: String(vData.remainingBalance)
            });
            window.location.href = window.PY.basePrefix() + 'payment-success.html?' + q.toString();
          } catch (err) {
            window.location.href = window.PY.basePrefix() + 'payment-failed.html?reason=' + encodeURIComponent(err.message);
          }
        },
        modal: {
          ondismiss: () => {
            console.info('Razorpay checkout dismissed by user.');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        const msg = (resp && resp.error && resp.error.description) || 'Payment failed';
        window.location.href = window.PY.basePrefix() + 'payment-failed.html?reason=' + encodeURIComponent(msg);
      });
      rzp.open();
    } catch (err) {
      alert('Payment could not be started: ' + err.message);
    }
  }
};
