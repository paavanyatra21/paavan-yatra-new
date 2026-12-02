/* ==========================================================================
   PAAVAN YATRA — SHARED UI UTILITIES, HEADER/FOOTER, SLIDER & WHATSAPP
   ========================================================================== */
'use strict';

window.PY = {
  esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  },
  inr(n) {
    const num = Number(n);
    if (!Number.isFinite(num)) return '₹0';
    const rounded = Math.round(num * 100) / 100;
    return Number.isInteger(rounded)
      ? '₹' + rounded.toLocaleString('en-IN')
      : '₹' + rounded.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  },
  waUrl(msg) {
    return 'https://wa.me/' + window.PY_CONFIG.whatsappNumber + '?text=' + encodeURIComponent(msg);
  },
  openWA(msg) {
    window.open(this.waUrl(msg), '_blank', 'noopener,noreferrer');
  },
  basePrefix() {
    const p = window.location.pathname;
    if (p.includes('/destinations/') || p.includes('/packages/') || p.includes('/admin/')) {
      return '../';
    }
    return '';
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const prefix = window.PY.basePrefix();

  // Fix relative paths on subpages if needed
  // Sticky header shadow
  const header = document.getElementById('header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }, { passive: true });
  }

  // Mobile hamburger
  const burger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  if (burger && nav) {
    const closeNav = () => {
      nav.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    };
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 880) closeNav(); });
  }

  // Accordions (FAQ)
  document.querySelectorAll('.acc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.acc-item');
      const wasOpen = item.classList.contains('open');
      const parent = item.parentElement;
      if (parent) {
        parent.querySelectorAll('.acc-item.open').forEach(o => {
          o.classList.remove('open');
          const b = o.querySelector('.acc-btn');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      }
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Footer year
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // Custom trip enquiry form (homepage / custom page)
  const customForm = document.getElementById('customTripForm');
  if (customForm) {
    customForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('ctName').value.trim();
      const phone = document.getElementById('ctPhone').value.trim();
      const dest = document.getElementById('ctDest').value.trim();
      const date = document.getElementById('ctDate').value.trim();
      const adults = document.getElementById('ctAdults').value;
      const children = document.getElementById('ctChildren').value;
      const days = document.getElementById('ctDays').value.trim();
      const budget = document.getElementById('ctBudget').value.trim();
      const notes = document.getElementById('ctNotes').value.trim();

      if (!name || !phone || !dest) {
        alert('Please enter your Full Name, WhatsApp Number and Destination.');
        return;
      }

      const msg = [
        'Hello Paavan Yatra Tours and Travels!',
        '',
        'I would like to enquire about a Customised Holiday Package:',
        'Name: ' + name,
        'WhatsApp Number: ' + phone,
        'Destination: ' + dest,
        'Travel Date: ' + (date || 'Flexible'),
        'Adults: ' + adults,
        'Children: ' + children,
        'Number of Days: ' + (days || 'To be discussed'),
        'Estimated Budget: ' + (budget || 'Flexible'),
        'Additional Requirements: ' + (notes || 'None'),
        '',
        'Please share availability and a customised quotation. (Final price and availability subject to confirmation.)'
      ].join('\n');

      window.PY.openWA(msg);
    });
  }
});
