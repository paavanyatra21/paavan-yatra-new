/* ==========================================================================
   PAAVAN YATRA — DYNAMIC PACKAGE CALCULATORS (ALL 11 PACKAGES)
   Strictly enforces each package document's exact pricing & business rules.
   Never exposes internal supplier costs or profit margins to customers.
   ========================================================================== */
'use strict';

window.PY_CALCULATORS = {
  init(packageId, mountId) {
    const root = document.getElementById(mountId);
    if (!root) return;

    const builders = {
      'ganpatipule-ratnagiri': this.ganpatipuleRatnagiri,
      'konkan-darshan': this.konkanDarshan,
      'dapoli-private-tour': this.dapoliPrivate,
      'malvan-tarkarli': this.malvanTarkarli,
      'mahabaleshwar-weekend': this.mahabaleshwar,
      'nashik-trimbakeshwar': this.nashikTrimbakeshwar,
      '3-jyotirlinga-yatra': this.threeJyotirlinga,
      'diveagar-1n2d': (r) => this.diveagar(r, '1n2d'),
      'diveagar-2n3d': (r) => this.diveagar(r, '2n3d'),
      'goa-highlights': this.goaHighlights,
      'goa-complete': this.goaComplete
    };

    const fn = builders[packageId];
    if (fn) fn.call(this, root, packageId);
  },

  sharedCustomerFields() {
    return `
      <div class="form-row-2">
        <div class="form-group">
          <label for="cName">Your Name *</label>
          <input id="cName" type="text" class="form-control" placeholder="Full name">
        </div>
        <div class="form-group">
          <label for="cPhone">WhatsApp / Phone *</label>
          <input id="cPhone" type="tel" class="form-control" placeholder="+91 XXXXX XXXXX">
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-group">
          <label for="cEmail">Email (optional)</label>
          <input id="cEmail" type="email" class="form-control" placeholder="you@example.com">
        </div>
        <div class="form-group">
          <label for="cDate">Travel Date</label>
          <input id="cDate" type="date" class="form-control">
        </div>
      </div>
    `;
  },

  sharedPaymentBlock(allowOnline = true) {
    return `
      <div class="calc-summary" id="calcSummary"></div>
      ${allowOnline ? `
      <div class="form-group">
        <label>Select Payment Option</label>
        <div class="pay-options">
          <label class="pay-opt active" id="optAdvance">
            <input type="radio" name="payOpt" value="advance" checked>
            Pay 50% Advance<br><small style="font-weight:400;">Balance after check-in</small>
          </label>
          <label class="pay-opt" id="optFull">
            <input type="radio" name="payOpt" value="full">
            Pay 100% Full<br><small style="font-weight:400;">Zero balance later</small>
          </label>
        </div>
      </div>` : ''}
      <div style="display:flex;flex-direction:column;gap:10px;">
        <button type="button" class="btn btn--wa btn--full" id="btnEnquireWA">Enquire on WhatsApp ↗</button>
        ${allowOnline ? `<button type="button" class="btn btn--primary btn--full" id="btnPayNow">Request Payment Link on WhatsApp →</button>` : ''}
      </div>
      <p style="font-size:11px;color:var(--muted);margin-top:10px;text-align:center;">Final prices &amp; upgrades are subject to hotel/vehicle availability and confirmation.</p>
    `;
  },

  bindPayToggle(root, onChange) {
    const opts = root.querySelectorAll('.pay-opt');
    opts.forEach(o => {
      o.addEventListener('click', () => {
        opts.forEach(x => x.classList.remove('active'));
        o.classList.add('active');
        const inp = o.querySelector('input');
        if (inp) inp.checked = true;
        onChange();
      });
    });
  },

  getPayOption(root) {
    const checked = root.querySelector('input[name="payOpt"]:checked');
    return checked ? checked.value : 'advance';
  },

  renderChildAgeInputs(container, count) {
    const n = Math.max(0, Math.min(10, Number(count) || 0));
    let html = '';
    for (let i = 1; i <= n; i++) {
      html += `
        <div class="form-group" style="margin-bottom:8px;">
          <label for="childAge_${i}">Child ${i} Age (years)</label>
          <input type="number" id="childAge_${i}" class="form-control child-age-inp" min="0" max="17" value="6">
        </div>`;
    }
    container.innerHTML = html;
  },

  // ── 1. GANPATIPULE – RATNAGIRI (1N/2D) ──
  ganpatipuleRatnagiri(root) {
    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-row-2">
        <div class="form-group"><label for="depCity">Departure City</label>
          <select id="depCity" class="form-control"><option>Mumbai</option><option>Pune</option></select>
        </div>
        <div class="form-group"><label for="adults">Adults (10+ yrs)</label>
          <input id="adults" type="number" class="form-control" min="1" value="2">
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-group"><label for="children">Children</label>
          <input id="children" type="number" class="form-control" min="0" max="10" value="0">
        </div>
        <div class="form-group"><label for="rooms">Hotel Rooms</label>
          <input id="rooms" type="number" class="form-control" min="1" value="1">
        </div>
      </div>
      <div id="childAgesBox"></div>

      <div class="form-group"><label>Optional Upgrades</label>
        <label class="check-card"><input type="checkbox" id="upBus"><span class="check-card__meta"><span>AC Sleeper Bus</span><span class="check-card__price">+₹1,000 / person</span></span></label>
        <select id="upRoom" class="form-control" style="margin-bottom:8px;">
          <option value="0">Standard Non-AC Room (Included)</option>
          <option value="500">Standard AC Room (+₹500 / room)</option>
          <option value="1500">Deluxe AC Room (+₹1,500 / room)</option>
        </select>
        <label class="check-card"><input type="checkbox" id="upVeh"><span class="check-card__meta"><span>AC Sightseeing Vehicle</span><span class="check-card__price">+₹500 / vehicle</span></span></label>
      </div>
      ${this.sharedPaymentBlock(true)}
    `;

    const adultsEl = root.querySelector('#adults');
    const childEl = root.querySelector('#children');
    const childBox = root.querySelector('#childAgesBox');
    const roomsEl = root.querySelector('#rooms');

    const update = () => {
      const adults = Math.max(1, Number(adultsEl.value) || 1);
      const ages = [...root.querySelectorAll('.child-age-inp')].map(i => Number(i.value) || 0);
      let childFree = 0, childHalf = 0, childFull = 0;
      ages.forEach(a => { if (a < 5) childFree++; else if (a <= 9) childHalf++; else childFull++; });

      const baseAdult = 5499;
      const payingPax = adults + childFull + childHalf; // bus upgrades apply to paying/seated pax
      const totalPax = adults + ages.length;
      const rooms = Math.max(1, Number(roomsEl.value) || 1);

      const adultCost = adults * baseAdult;
      const childCost = (childHalf * (baseAdult * 0.5)) + (childFull * baseAdult);
      const busUp = root.querySelector('#upBus').checked ? (adults + childHalf + childFull) * 1000 : 0;
      const roomRate = Number(root.querySelector('#upRoom').value) || 0;
      const roomUp = rooms * roomRate;
      const vehUp = root.querySelector('#upVeh').checked ? 500 : 0;

      const total = adultCost + childCost + busUp + roomUp + vehUp;
      const perAdultEq = total / (adults + childFull + childHalf * 0.5);
      const adv = total * 0.5;
      const payOpt = this.getPayOption(root);
      const payNow = payOpt === 'full' ? total : adv;

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>Adults (${adults} × ₹5,499)</span><span>${window.PY.inr(adultCost)}</span></div>
        ${ages.length ? `<div class="calc-line"><span>Children (${childFree} free, ${childHalf} half, ${childFull} full)</span><span>${window.PY.inr(childCost)}</span></div>` : ''}
        ${busUp ? `<div class="calc-line"><span>AC Sleeper Bus Upgrade</span><span>${window.PY.inr(busUp)}</span></div>` : ''}
        ${roomUp ? `<div class="calc-line"><span>AC Room Upgrade (${rooms} room)</span><span>${window.PY.inr(roomUp)}</span></div>` : ''}
        ${vehUp ? `<div class="calc-line"><span>AC Sightseeing Vehicle</span><span>${window.PY.inr(vehUp)}</span></div>` : ''}
        <div class="calc-total"><span>Total Package (${totalPax} pax)</span><strong>${window.PY.inr(total)}</strong></div>
        <div style="font-size:12px;color:var(--muted);text-align:right;">Approx. ${window.PY.inr(perAdultEq)} per full-fare person</div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(adv)}</strong></div>
        </div>
      `;

      return { total, payNow, adv, payOpt, adults, ages, rooms, dep: root.querySelector('#depCity').value,
        bus: root.querySelector('#upBus').checked ? 'AC Sleeper Bus' : 'Non-AC Bus',
        room: root.querySelector('#upRoom').selectedOptions[0].text,
        veh: root.querySelector('#upVeh').checked ? 'AC Vehicle' : 'Non-AC Vehicle'
      };
    };

    childEl.addEventListener('input', () => {
      this.renderChildAgeInputs(childBox, childEl.value);
      childBox.querySelectorAll('input').forEach(i => i.addEventListener('input', update));
      update();
    });
    root.querySelectorAll('input, select').forEach(el => el.addEventListener('input', update));
    this.bindPayToggle(root, update);
    const state = update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      const name = root.querySelector('#cName').value.trim();
      const phone = root.querySelector('#cPhone').value.trim();
      const date = root.querySelector('#cDate').value;
      window.PY.openWA([
        'Hello Paavan Yatra Tours and Travels!', '',
        'Enquiry for: Ganpatipule – Ratnagiri (1N/2D)',
        name ? 'Name: ' + name : '', phone ? 'Phone: ' + phone : '',
        'Departure: ' + s.dep, 'Travel Date: ' + (date || 'Flexible'),
        'Adults: ' + s.adults + (s.ages.length ? ' | Children Ages: ' + s.ages.join(', ') : ''),
        'Rooms: ' + s.rooms,
        'Bus: ' + s.bus, 'Room: ' + s.room, 'Sightseeing Vehicle: ' + s.veh,
        'Estimated Total: ' + window.PY.inr(s.total),
        '50% Advance: ' + window.PY.inr(s.adv), '',
        'Please confirm availability and final booking details.'
      ].filter(Boolean).join('\n'));
    });

    root.querySelector('#btnPayNow').addEventListener('click', () => {
      const s = update();
      const name = root.querySelector('#cName').value.trim();
      const phone = root.querySelector('#cPhone').value.trim();
      if (!name || !phone) { alert('Please enter your Name and Phone Number before payment.'); return; }
      window.PY_PAYMENT.startCheckout({
        packageId: 'ganpatipule-ratnagiri',
        packageName: 'Ganpatipule – Ratnagiri (1N/2D)',
        customerName: name, customerPhone: phone,
        customerEmail: root.querySelector('#cEmail').value.trim(),
        travelDate: root.querySelector('#cDate').value,
        paymentOption: s.payOpt,
        payNowAmount: s.payNow,
        clientEstimatedTotal: s.total,
        selections: { dep: s.dep, adults: s.adults, childAges: s.ages, rooms: s.rooms, upBus: root.querySelector('#upBus').checked, upRoom: Number(root.querySelector('#upRoom').value), upVeh: root.querySelector('#upVeh').checked }
      });
    });
  },

  // ── 2. KONKAN DARSHAN (4N/5D) WITH CONFIRMED PER-PERSON SLABS ──
  konkanDarshan(root) {
    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-row-2">
        <div class="form-group"><label for="kdCat">Hotel &amp; Vehicle Category</label>
          <select id="kdCat" class="form-control">
            <option value="standard">Standard (Non-AC Hotel + Non-AC Vehicle)</option>
            <option value="premium">Premium (Premium AC Hotel + AC Vehicle)</option>
            <option value="threestar">3-Star (3-Star AC Hotel + AC Vehicle)</option>
          </select>
        </div>
        <div class="form-group"><label for="kdPax">Number of Travellers</label>
          <input id="kdPax" type="number" class="form-control" min="2" value="2">
        </div>
      </div>
      <div class="form-group">
        <label class="check-card">
          <input type="checkbox" id="kdTickets">
          <span class="check-card__meta">
            <span>Optional Mumbai / Pune Round-Trip Travel Tickets (Indicative)</span>
            <span class="check-card__price">+₹2,000 / person</span>
          </span>
        </label>
      </div>
      <div class="notice-box notice-box--blue">
        <strong>Included:</strong> Malvan Water Sports Package worth ₹1,000/person, 4 Breakfasts &amp; Private Transport (Ratnagiri pickup to Malvan drop).
      </div>
      ${this.sharedPaymentBlock(true)}
    `;

    const RATES = {
      standard:  { r2: 9000,  r4: 6400, r6: 5600, label: 'Standard (Non-AC Hotel + Non-AC Vehicle)' },
      premium:   { r2: 10300, r4: 7700, r6: 6800, label: 'Premium (Premium AC Hotel + AC Vehicle)' },
      threestar: { r2: 12100, r4: 9500, r6: 8600, label: '3-Star (3-Star AC Hotel + AC Vehicle)' }
    };

    const update = () => {
      const cat = root.querySelector('#kdCat').value;
      const pax = Math.max(2, Number(root.querySelector('#kdPax').value) || 2);
      const r = RATES[cat];
      const basePerPerson = pax <= 2 ? r.r2 : pax <= 4 ? r.r4 : r.r6;
      const rooms = Math.ceil(pax / 2);
      const pkgTotal = pax * basePerPerson;
      const ticketCost = root.querySelector('#kdTickets').checked ? pax * 2000 : 0;
      const total = pkgTotal + ticketCost;
      const perPersonTotal = total / pax;
      const adv = total * 0.5;
      const payOpt = this.getPayOption(root);
      const payNow = payOpt === 'full' ? total : adv;

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>${pax} Travellers × ${window.PY.inr(basePerPerson)}/person</span><span>${window.PY.inr(pkgTotal)}</span></div>
        <div class="calc-line"><span>Rooms (Double Sharing)</span><span>${rooms} Room(s) × 4 Nights</span></div>
        ${ticketCost ? `<div class="calc-line"><span>Mumbai/Pune Round-Trip Tickets (Indicative)</span><span>${window.PY.inr(ticketCost)}</span></div>` : ''}
        <div class="calc-total"><span>Total Package Price</span><strong>${window.PY.inr(total)}</strong></div>
        <div style="font-size:12px;color:var(--muted);text-align:right;">${window.PY.inr(perPersonTotal)} per person</div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(adv)}</strong></div>
        </div>
      `;
      return { cat, label: r.label, pax, rooms, total, perPersonTotal, adv, payOpt, payNow, tickets: root.querySelector('#kdTickets').checked };
    };

    root.querySelectorAll('input, select').forEach(el => el.addEventListener('input', update));
    this.bindPayToggle(root, update);
    update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      window.PY.openWA([
        'Hello Paavan Yatra,', '',
        'I am interested in your Konkan Darshan 4 Nights / 5 Days package.',
        'Number of Travellers: ' + s.pax,
        'Hotel & Vehicle Category: ' + s.label,
        'Rooms: ' + s.rooms,
        'Travel Date: ' + (root.querySelector('#cDate').value || 'Flexible'),
        'Pickup: Ratnagiri Railway Station',
        'Departure: Malvan Railway Station / Bus Stand',
        'Round-Trip Travel Tickets: ' + (s.tickets ? 'Yes (+₹2,000/person indicative)' : 'No'),
        'Total Package Price: ' + window.PY.inr(s.total),
        'Per Person Price: ' + window.PY.inr(s.perPersonTotal),
        '50% Advance: ' + window.PY.inr(s.adv), '',
        'Please share the booking details.'
      ].join('\n'));
    });

    root.querySelector('#btnPayNow').addEventListener('click', () => {
      const s = update();
      const name = root.querySelector('#cName').value.trim();
      const phone = root.querySelector('#cPhone').value.trim();
      if (!name || !phone) { alert('Please enter your Name and Phone Number.'); return; }
      window.PY_PAYMENT.startCheckout({
        packageId: 'konkan-darshan', packageName: 'Konkan Darshan (4N/5D)',
        customerName: name, customerPhone: phone,
        customerEmail: root.querySelector('#cEmail').value.trim(),
        travelDate: root.querySelector('#cDate').value,
        paymentOption: s.payOpt, payNowAmount: s.payNow, clientEstimatedTotal: s.total,
        selections: { category: s.cat, pax: s.pax, tickets: s.tickets }
      });
    });
  },

  // ── 3. DAPOLI PRIVATE TOUR (1N/2D) ──
  dapoliPrivate(root) {
    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-row-2">
        <div class="form-group"><label for="dpGroup">Adult Group Size</label>
          <select id="dpGroup" class="form-control">
            <option value="2">2 Persons (₹5,599 / person)</option>
            <option value="4">4 Persons (₹5,299 / person)</option>
            <option value="6">6 Persons (₹4,999 / person)</option>
            <option value="8">8 Persons (₹4,799 / person)</option>
            <option value="custom">Other / More than 8 (Custom Quote)</option>
          </select>
        </div>
        <div class="form-group"><label for="dpChildren">Children</label>
          <input id="dpChildren" type="number" class="form-control" min="0" max="10" value="0">
        </div>
      </div>
      <div id="dpChildAges"></div>
      <div class="form-group"><label for="dpRooms">Hotel Rooms</label>
        <input id="dpRooms" type="number" class="form-control" min="1" value="1">
      </div>
      <div class="form-group"><label>Optional AC Upgrades (Mumbai Departure)</label>
        <label class="check-card"><input type="checkbox" id="dpBus"><span class="check-card__meta"><span>AC Bus Upgrade</span><span class="check-card__price">+₹800 / person</span></span></label>
        <label class="check-card"><input type="checkbox" id="dpRoom"><span class="check-card__meta"><span>AC Hotel Room</span><span class="check-card__price">+₹500 / room</span></span></label>
        <label class="check-card"><input type="checkbox" id="dpVeh"><span class="check-card__meta"><span>Private AC Sightseeing Vehicle</span><span class="check-card__price">+₹500 / vehicle</span></span></label>
      </div>
      ${this.sharedPaymentBlock(true)}
    `;

    const GROUP_RATES = { '2': 5599, '4': 5299, '6': 4999, '8': 4799 };
    const childEl = root.querySelector('#dpChildren');
    const childBox = root.querySelector('#dpChildAges');

    const update = () => {
      const grp = root.querySelector('#dpGroup').value;
      const payBtn = root.querySelector('#btnPayNow');
      if (grp === 'custom') {
        root.querySelector('#calcSummary').innerHTML = `<div class="notice-box notice-box--amber"><strong>Custom Quotation Required:</strong> For group sizes other than 2, 4, 6 or 8 persons, please enquire on WhatsApp for a tailored quotation.</div>`;
        if (payBtn) payBtn.style.display = 'none';
        return { custom: true };
      }
      if (payBtn) payBtn.style.display = 'inline-flex';
      const adults = Number(grp);
      const rate = GROUP_RATES[grp];
      const ages = [...root.querySelectorAll('.child-age-inp')].map(i => Number(i.value) || 0);
      let childCost = 0, payingChildren = 0;
      ages.forEach(a => {
        if (a >= 5 && a <= 9) { childCost += rate * 0.5; payingChildren++; }
        else if (a >= 10) { childCost += rate; payingChildren++; }
      });
      const rooms = Math.max(1, Number(root.querySelector('#dpRooms').value) || 1);
      const baseCost = adults * rate;
      const busUp = root.querySelector('#dpBus').checked ? (adults + payingChildren) * 800 : 0;
      const roomUp = root.querySelector('#dpRoom').checked ? rooms * 500 : 0;
      const vehUp = root.querySelector('#dpVeh').checked ? 500 : 0;
      const total = baseCost + childCost + busUp + roomUp + vehUp;
      const adv = total * 0.5;
      const payOpt = this.getPayOption(root);
      const payNow = payOpt === 'full' ? total : adv;

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>Adults (${adults} × ${window.PY.inr(rate)})</span><span>${window.PY.inr(baseCost)}</span></div>
        ${ages.length ? `<div class="calc-line"><span>Children (${ages.length})</span><span>${window.PY.inr(childCost)}</span></div>` : ''}
        ${busUp ? `<div class="calc-line"><span>AC Bus Upgrade</span><span>${window.PY.inr(busUp)}</span></div>` : ''}
        ${roomUp ? `<div class="calc-line"><span>AC Hotel Room (${rooms})</span><span>${window.PY.inr(roomUp)}</span></div>` : ''}
        ${vehUp ? `<div class="calc-line"><span>Private AC Vehicle</span><span>${window.PY.inr(vehUp)}</span></div>` : ''}
        <div class="calc-total"><span>Total Package</span><strong>${window.PY.inr(total)}</strong></div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(adv)}</strong></div>
        </div>
      `;
      return { custom: false, adults, ages, rooms, total, adv, payOpt, payNow };
    };

    childEl.addEventListener('input', () => {
      this.renderChildAgeInputs(childBox, childEl.value);
      childBox.querySelectorAll('input').forEach(i => i.addEventListener('input', update));
      update();
    });
    root.querySelectorAll('input, select').forEach(el => el.addEventListener('input', update));
    this.bindPayToggle(root, update);
    update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      window.PY.openWA([
        'Hello Paavan Yatra!', '',
        'Enquiry for: Dapoli – Murud – Harnai – Anjarle (1N/2D Private Tour)',
        'Departure: Mumbai',
        s.custom ? 'Group Size: Custom (>8 or unlisted)' : 'Adults: ' + s.adults + (s.ages.length ? ' | Child Ages: ' + s.ages.join(', ') : ''),
        s.custom ? '' : 'Estimated Total: ' + window.PY.inr(s.total),
        'Please share availability and booking details.'
      ].filter(Boolean).join('\n'));
    });

    root.querySelector('#btnPayNow').addEventListener('click', () => {
      const s = update();
      if (s.custom) return;
      const name = root.querySelector('#cName').value.trim();
      const phone = root.querySelector('#cPhone').value.trim();
      if (!name || !phone) { alert('Please enter your Name and Phone Number.'); return; }
      window.PY_PAYMENT.startCheckout({
        packageId: 'dapoli-private-tour', packageName: 'Dapoli Private Tour (1N/2D)',
        customerName: name, customerPhone: phone, customerEmail: root.querySelector('#cEmail').value.trim(),
        paymentOption: s.payOpt, payNowAmount: s.payNow, clientEstimatedTotal: s.total
      });
    });
  },

  // ── 4. MALVAN – TARKARLI (1N/2D) ──
  malvanTarkarli(root) {
    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-row-2">
        <div class="form-group"><label for="mtDep">Departure City</label><select id="mtDep" class="form-control"><option>Mumbai</option><option>Pune</option></select></div>
        <div class="form-group"><label for="mtPax">Passengers</label><input id="mtPax" type="number" class="form-control" min="1" value="2"></div>
      </div>
      <div class="form-group"><label for="mtRooms">Hotel Rooms</label><input id="mtRooms" type="number" class="form-control" min="1" value="1"></div>
      <div class="form-group"><label>Optional Upgrades &amp; Extensions</label>
        <label class="check-card"><input type="checkbox" id="mtBus"><span class="check-card__meta"><span>AC Sleeper Bus</span><span class="check-card__price">+₹1,000 / person</span></span></label>
        <select id="mtRoom" class="form-control" style="margin-bottom:8px;">
          <option value="0">Standard Non-AC Hotel Room (Included)</option>
          <option value="500">Standard AC Hotel Room (+₹500 / room)</option>
          <option value="1500">Deluxe AC Hotel Room (+₹1,500 / room)</option>
        </select>
        <label class="check-card"><input type="checkbox" id="mtVeh"><span class="check-card__meta"><span>AC Sightseeing Vehicle</span><span class="check-card__price">+₹500 / vehicle</span></span></label>
        <label class="check-card"><input type="checkbox" id="mtBoat"><span class="check-card__meta"><span>Optional Devbag Boat Ride Extension (Nivati, Mhatarichi Chul, Golden Rock)</span><span class="check-card__price">+₹700 / person</span></span></label>
      </div>
      <div class="notice-box notice-box--blue">Sindhudurg Fort ferry tickets are excluded and payable directly at Malvan Jetty.</div>
      ${this.sharedPaymentBlock(true)}
    `;

    const update = () => {
      const pax = Math.max(1, Number(root.querySelector('#mtPax').value) || 1);
      const rooms = Math.max(1, Number(root.querySelector('#mtRooms').value) || 1);
      const base = pax * 5499;
      const bus = root.querySelector('#mtBus').checked ? pax * 1000 : 0;
      const room = rooms * (Number(root.querySelector('#mtRoom').value) || 0);
      const veh = root.querySelector('#mtVeh').checked ? 500 : 0;
      const boat = root.querySelector('#mtBoat').checked ? pax * 700 : 0;
      const total = base + bus + room + veh + boat;
      const adv = total * 0.5;
      const payOpt = this.getPayOption(root);
      const payNow = payOpt === 'full' ? total : adv;

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>Base Package (${pax} × ₹5,499)</span><span>${window.PY.inr(base)}</span></div>
        ${bus ? `<div class="calc-line"><span>AC Sleeper Bus</span><span>${window.PY.inr(bus)}</span></div>` : ''}
        ${room ? `<div class="calc-line"><span>AC Room Upgrade</span><span>${window.PY.inr(room)}</span></div>` : ''}
        ${veh ? `<div class="calc-line"><span>AC Sightseeing Vehicle</span><span>${window.PY.inr(veh)}</span></div>` : ''}
        ${boat ? `<div class="calc-line"><span>Devbag Boat Extension</span><span>${window.PY.inr(boat)}</span></div>` : ''}
        <div class="calc-total"><span>Total Package</span><strong>${window.PY.inr(total)}</strong></div>
        <div style="font-size:12px;color:var(--muted);text-align:right;">${window.PY.inr(total / pax)} per person</div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(adv)}</strong></div>
        </div>
      `;
      return { pax, rooms, total, adv, payOpt, payNow, dep: root.querySelector('#mtDep').value };
    };
    root.querySelectorAll('input, select').forEach(e => e.addEventListener('input', update));
    this.bindPayToggle(root, update);
    update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      window.PY.openWA([
        'Hello Paavan Yatra!', '',
        'Enquiry for: Malvan – Tarkarli Tour (1N/2D)',
        'Departure: ' + s.dep, 'Passengers: ' + s.pax, 'Rooms: ' + s.rooms,
        'Devbag Boat Extension (+₹700/pp): ' + (root.querySelector('#mtBoat').checked ? 'Yes' : 'No'),
        'Total Package: ' + window.PY.inr(s.total), '50% Advance: ' + window.PY.inr(s.adv)
      ].join('\n'));
    });

    root.querySelector('#btnPayNow').addEventListener('click', () => {
      const s = update();
      const name = root.querySelector('#cName').value.trim();
      const phone = root.querySelector('#cPhone').value.trim();
      if (!name || !phone) { alert('Please enter your Name and Phone Number.'); return; }
      window.PY_PAYMENT.startCheckout({
        packageId: 'malvan-tarkarli', packageName: 'Malvan – Tarkarli Tour (1N/2D)',
        customerName: name, customerPhone: phone, customerEmail: root.querySelector('#cEmail').value.trim(),
        paymentOption: s.payOpt, payNowAmount: s.payNow, clientEstimatedTotal: s.total
      });
    });
  },

  // ── 5. MAHABALESHWAR WEEKEND (1N/2D) ──
  mahabaleshwar(root) {
    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-row-2">
        <div class="form-group"><label for="mbDep">Departure City</label><select id="mbDep" class="form-control"><option>Mumbai</option><option>Pune</option></select></div>
        <div class="form-group"><label for="mbPax">Adults / Passengers</label><input id="mbPax" type="number" class="form-control" min="1" value="2"></div>
      </div>
      <div class="form-group"><label for="mbRooms">Hotel Rooms</label><input id="mbRooms" type="number" class="form-control" min="1" value="1"></div>
      <div class="form-group"><label>Optional Upgrades</label>
        <label class="check-card"><input type="checkbox" id="mbBus"><span class="check-card__meta"><span>AC Sleeper Bus (Both Ways)</span><span class="check-card__price">+₹1,000 / person</span></span></label>
        <label class="check-card"><input type="checkbox" id="mbRoom"><span class="check-card__meta"><span>AC Hotel Room</span><span class="check-card__price">+₹500 / room</span></span></label>
      </div>
      <div class="form-group"><label>Sightseeing Vehicle (Select One)</label>
        <label class="check-card"><input type="radio" name="mbSight" value="0" checked><span class="check-card__meta"><span>Non-AC Sharing (Default)</span><span class="check-card__price">Included</span></span></label>
        <label class="check-card"><input type="radio" name="mbSight" value="250"><span class="check-card__meta"><span>AC Sharing Sightseeing</span><span class="check-card__price">+₹250 / person</span></span></label>
        <label class="check-card"><input type="radio" name="mbSight" value="1500"><span class="check-card__meta"><span>Private Sightseeing Car</span><span class="check-card__price">+₹1,500 / person</span></span></label>
      </div>
      ${this.sharedPaymentBlock(false)}
    `;

    const update = () => {
      const pax = Math.max(1, Number(root.querySelector('#mbPax').value) || 1);
      const rooms = Math.max(1, Number(root.querySelector('#mbRooms').value) || 1);
      const base = pax * 5999;
      const bus = root.querySelector('#mbBus').checked ? pax * 1000 : 0;
      const room = root.querySelector('#mbRoom').checked ? rooms * 500 : 0;
      const sightEl = root.querySelector('input[name="mbSight"]:checked');
      const sightRate = Number(sightEl.value) || 0;
      const sight = pax * sightRate;
      const total = base + bus + room + sight;
      const adv = total * 0.5;

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>Base Package (${pax} × ₹5,999)</span><span>${window.PY.inr(base)}</span></div>
        ${bus ? `<div class="calc-line"><span>AC Sleeper Bus (${pax} × ₹1,000)</span><span>${window.PY.inr(bus)}</span></div>` : ''}
        ${room ? `<div class="calc-line"><span>AC Hotel Room (${rooms} × ₹500)</span><span>${window.PY.inr(room)}</span></div>` : ''}
        ${sight ? `<div class="calc-line"><span>Sightseeing Upgrade</span><span>${window.PY.inr(sight)}</span></div>` : ''}
        <div class="calc-total"><span>Total Package</span><strong>${window.PY.inr(total)}</strong></div>
        <div style="font-size:12px;color:var(--muted);text-align:right;">${window.PY.inr(total / pax)} per person</div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(adv)}</strong></div>
        </div>
      `;
      return { pax, rooms, total, adv, sightLabel: sightEl.closest('label').innerText.trim(), dep: root.querySelector('#mbDep').value };
    };
    root.querySelectorAll('input, select').forEach(e => e.addEventListener('input', update));
    update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      window.PY.openWA([
        'Hello Paavan Yatra!', '',
        'Enquiry for: Mahabaleshwar Weekend Getaway (1N/2D)',
        'Customer Name: ' + (root.querySelector('#cName').value.trim() || 'Not provided'),
        'Departure City: ' + s.dep,
        'Passengers: ' + s.pax + ' | Rooms: ' + s.rooms,
        'Bus Upgrade: ' + (root.querySelector('#mbBus').checked ? 'AC Sleeper Bus' : 'Non-AC Bus'),
        'Hotel Upgrade: ' + (root.querySelector('#mbRoom').checked ? 'AC Hotel Room' : 'Non-AC Room'),
        'Sightseeing: ' + s.sightLabel.replace(/\n/g, ' '),
        'Total Package Price: ' + window.PY.inr(s.total),
        '50% Advance: ' + window.PY.inr(s.adv)
      ].join('\n'));
    });
  },

  // ── 6. NASHIK & TRIMBAKESHWAR JYOTIRLING (1N/2D) ──
  nashikTrimbakeshwar(root) {
    const MUMBAI_STOPS = ['Borivali','Kandivali','Malad','Goregaon','Jogeshwari','Andheri','Vile Parle','Santacruz','Khar','Bandra','Ghatkopar','Vikhroli','Kanjurmarg','Bhandup','Mulund','Thane','Kalyan'];
    const PUNE_STOPS = ['Swargate','Shivaji Nagar'];

    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-row-2">
        <div class="form-group"><label for="nkCat">Package Category</label>
          <select id="nkCat" class="form-control">
            <option value="standard">Standard – Full Non-AC (₹4,499/pp)</option>
            <option value="premium">Premium – Full AC (₹5,499/pp)</option>
            <option value="luxury">Luxury – 3-Star AC (₹6,499/pp)</option>
          </select>
        </div>
        <div class="form-group"><label for="nkAdults">Adults (Min 2)</label><input id="nkAdults" type="number" class="form-control" min="2" value="2"></div>
      </div>
      <div class="form-row-2">
        <div class="form-group"><label for="nkArrival">Nashik Arrival Point</label>
          <select id="nkArrival" class="form-control"><option>Nashik Railway Station</option><option>Nashik Airport</option><option>Nashik Bus Stand</option></select>
        </div>
        <div class="form-group"><label for="nkDeparture">Nashik Departure Point</label>
          <select id="nkDeparture" class="form-control"><option>Nashik Railway Station</option><option>Nashik Airport</option><option>Nashik Bus Stand</option></select>
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-group"><label for="nkChildren">Children</label><input id="nkChildren" type="number" class="form-control" min="0" max="8" value="0"></div>
        <div class="form-group"><label for="nkVeh">Local Vehicle</label>
          <select id="nkVeh" class="form-control">
            <option value="default">Category Default Sedan</option>
            <option value="ertiga">Ertiga Upgrade (On Request)</option>
            <option value="innova">Innova Crysta Upgrade (On Request)</option>
          </select>
        </div>
      </div>
      <div id="nkChildAges"></div>
      <div class="form-group"><label for="nkBus">Optional AC Return Bus (Mumbai / Pune)</label>
        <select id="nkBus" class="form-control">
          <option value="none">No bus required – own transportation</option>
          <option value="mumbai">AC Bus from Mumbai &amp; Return (+₹1,500 / bus pax)</option>
          <option value="pune">AC Bus from Pune &amp; Return (+₹1,500 / bus pax)</option>
        </select>
      </div>
      <div id="nkBusStopsBox" style="display:none;">
        <div class="form-row-2">
          <div class="form-group"><label for="nkBusPax">Bus Passengers</label><input id="nkBusPax" type="number" class="form-control" min="1" value="2"></div>
          <div class="form-group"><label for="nkStop">Proposed Boarding Point</label><select id="nkStop" class="form-control"></select></div>
        </div>
        <div class="notice-box notice-box--amber">Boarding stops are proposed options subject to bus operator route confirmation.</div>
      </div>
      <div id="nkManualNotice"></div>
      ${this.sharedPaymentBlock(true)}
    `;

    const PRICES = { standard: 4499, premium: 5499, luxury: 6499 };
    const busEl = root.querySelector('#nkBus');
    const stopsBox = root.querySelector('#nkBusStopsBox');
    const stopSel = root.querySelector('#nkStop');
    const childEl = root.querySelector('#nkChildren');
    const childBox = root.querySelector('#nkChildAges');

    const updateStops = () => {
      const v = busEl.value;
      if (v === 'none') { stopsBox.style.display = 'none'; return; }
      stopsBox.style.display = 'block';
      const list = v === 'mumbai' ? MUMBAI_STOPS : PUNE_STOPS;
      stopSel.innerHTML = list.map(s => `<option>${s}</option>`).join('');
    };

    const update = () => {
      const cat = root.querySelector('#nkCat').value;
      const adults = Math.max(2, Number(root.querySelector('#nkAdults').value) || 2);
      const kids = Math.max(0, Number(childEl.value) || 0);
      const rooms = Math.ceil(adults / 2);
      const baseRate = PRICES[cat];
      const mainCost = adults * baseRate;
      const busOn = busEl.value !== 'none';
      const busPax = busOn ? Math.max(1, Number(root.querySelector('#nkBusPax').value) || 1) : 0;
      const busCost = busPax * 1500;
      const total = mainCost + busCost;
      const adv = total * 0.5;
      const payOpt = this.getPayOption(root);
      const payNow = payOpt === 'full' ? total : adv;

      const noticeEl = root.querySelector('#nkManualNotice');
      const payBtn = root.querySelector('#btnPayNow');
      if (kids > 0 || adults > 2) {
        noticeEl.innerHTML = `<div class="notice-box notice-box--amber"><strong>Confirmation Note:</strong> ${kids > 0 ? 'Child pricing requires manual confirmation. ' : ''}${adults > 2 ? 'Groups above 2 adults are verified for room &amp; vehicle capacity before confirmation.' : ''}</div>`;
      } else {
        noticeEl.innerHTML = '';
      }
      if (payBtn) payBtn.style.display = kids > 0 ? 'none' : 'inline-flex';

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>Main Package (${adults} × ${window.PY.inr(baseRate)})</span><span>${window.PY.inr(mainCost)}</span></div>
        <div class="calc-line"><span>Estimated Rooms</span><span>${rooms} Room(s)</span></div>
        ${busCost ? `<div class="calc-line"><span>Optional AC Bus (${busPax} × ₹1,500)</span><span>${window.PY.inr(busCost)}</span></div>` : ''}
        <div class="calc-total"><span>Total Estimate</span><strong>${window.PY.inr(total)}</strong></div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(adv)}</strong></div>
        </div>
      `;
      return { cat, adults, kids, rooms, total, adv, payOpt, payNow, busOn, busPax };
    };

    busEl.addEventListener('change', () => { updateStops(); update(); });
    childEl.addEventListener('input', () => { this.renderChildAgeInputs(childBox, childEl.value); update(); });
    root.querySelectorAll('input, select').forEach(e => e.addEventListener('input', update));
    this.bindPayToggle(root, update);
    updateStops();
    update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      window.PY.openWA([
        'Hello Paavan Yatra!', '',
        'Enquiry for: Nashik & Trimbakeshwar Jyotirling (1N/2D)',
        'Category: ' + s.cat.toUpperCase(),
        'Adults: ' + s.adults + ' | Children: ' + s.kids,
        'Arrival Point: ' + root.querySelector('#nkArrival').value + ' | Departure Point: ' + root.querySelector('#nkDeparture').value,
        'Vehicle: ' + root.querySelector('#nkVeh').selectedOptions[0].text,
        'Optional AC Bus: ' + (s.busOn ? busEl.value.toUpperCase() + ' (' + s.busPax + ' pax, Boarding/Drop: ' + stopSel.value + ')' : 'Own transport'),
        'Estimated Total: ' + window.PY.inr(s.total),
        '50% Advance: ' + window.PY.inr(s.adv)
      ].join('\n'));
    });
    root.querySelector('#btnPayNow').addEventListener('click', () => {
      const s = update();
      const name = root.querySelector('#cName').value.trim();
      const phone = root.querySelector('#cPhone').value.trim();
      if (!name || !phone) { alert('Please enter your Name and Phone Number.'); return; }
      window.PY_PAYMENT.startCheckout({
        packageId: 'nashik-trimbakeshwar', packageName: 'Nashik & Trimbakeshwar Jyotirling',
        customerName: name, customerPhone: phone, customerEmail: root.querySelector('#cEmail').value.trim(),
        paymentOption: s.payOpt, payNowAmount: s.payNow, clientEstimatedTotal: s.total
      });
    });
  },

  // ── 7. MAHARASHTRA 3 JYOTIRLINGA YATRA (2N/3D) ──
  threeJyotirlinga(root) {
    // Public calculator computes exact customer selling prices; supplier costs & 20% markup are never shown
    const HOTEL_NIGHTLY = { standard: 1800, premium: 2800, luxury: 4500 };
    const VEHICLES = {
      pune:   { sedan: 15500, ertiga: 19500, innova: 25500, two_sedans: 31000, innova_sedan: 41000, tt12: 38000, tt15: 43000 },
      mumbai: { sedan: 18500, ertiga: 23000, innova: 29000, two_sedans: 37000, innova_sedan: 47500, tt12: 43000, tt15: 48000 }
    };
    const VEH_META = {
      sedan:        { name: 'One Sedan', cap: 4 },
      ertiga:       { name: 'One Ertiga SUV', cap: 7 },
      innova:       { name: 'One Innova Crysta', cap: 7 },
      two_sedans:   { name: 'Two Sedan Cars', cap: 10 },
      innova_sedan: { name: 'Innova Crysta + Sedan', cap: 10 },
      tt12:         { name: '12-Seater Tempo Traveller', cap: 12 },
      tt15:         { name: '15-Seater Tempo Traveller (Provisional)', cap: 15 }
    };

    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-row-2">
        <div class="form-group"><label for="jyDep">Departure City</label>
          <select id="jyDep" class="form-control"><option value="pune">Pune</option><option value="mumbai">Mumbai</option></select>
        </div>
        <div class="form-group"><label for="jyHotel">Hotel Category (Double Sharing)</label>
          <select id="jyHotel" class="form-control">
            <option value="standard">Standard Hotel</option>
            <option value="premium">Premium Hotel</option>
            <option value="luxury">Luxury Hotel</option>
          </select>
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-group"><label for="jyAdults">Adults</label><input id="jyAdults" type="number" class="form-control" min="1" value="4"></div>
        <div class="form-group"><label for="jyKids">Chargeable Children</label><input id="jyKids" type="number" class="form-control" min="0" value="0"></div>
      </div>
      <div class="form-group"><label for="jyVeh">Recommended &amp; Alternative Vehicles</label>
        <select id="jyVeh" class="form-control"></select>
      </div>
      <div id="jyNotice"></div>
      ${this.sharedPaymentBlock(true)}
    `;

    const depEl = root.querySelector('#jyDep');
    const hotelEl = root.querySelector('#jyHotel');
    const adultsEl = root.querySelector('#jyAdults');
    const kidsEl = root.querySelector('#jyKids');
    const vehEl = root.querySelector('#jyVeh');

    function allowedVehicles(pax) {
      if (pax <= 4) return ['sedan', 'ertiga', 'innova'];
      if (pax <= 7) return ['ertiga', 'innova'];
      if (pax <= 10) return ['two_sedans', 'innova_sedan', 'tt12', 'tt15'];
      if (pax <= 12) return ['tt12', 'tt15'];
      if (pax <= 15) return ['tt15'];
      return [];
    }

    const rebuildVehicleOptions = () => {
      const pax = (Number(adultsEl.value) || 1) + (Number(kidsEl.value) || 0);
      const allowed = allowedVehicles(pax);
      const dep = depEl.value;
      if (!allowed.length) {
        vehEl.innerHTML = `<option value="custom">16+ Passengers – Custom Bus / Multi-Vehicle Quote</option>`;
        return;
      }
      const prev = vehEl.value;
      vehEl.innerHTML = allowed.map((k, idx) =>
        `<option value="${k}">${VEH_META[k].name}${idx === 0 ? ' (Recommended)' : ''} · Up to ${VEH_META[k].cap} pax</option>`
      ).join('');
      if (allowed.includes(prev)) vehEl.value = prev;
    };

    const update = () => {
      const pax = (Number(adultsEl.value) || 1) + (Number(kidsEl.value) || 0);
      const dep = depEl.value;
      const hCat = hotelEl.value;
      const vKey = vehEl.value;
      const payBtn = root.querySelector('#btnPayNow');

      if (vKey === 'custom' || pax > 15) {
        root.querySelector('#calcSummary').innerHTML = `<div class="notice-box notice-box--amber"><strong>Price on Request (16+ Guests):</strong> Please send an enquiry on WhatsApp for a bus or multi-vehicle quotation.</div>`;
        if (payBtn) payBtn.style.display = 'none';
        return { custom: true, pax, dep };
      }

      const rooms = Math.ceil(pax / 2);
      const hotelCost = HOTEL_NIGHTLY[hCat] * rooms * 2;
      const vehCost = VEHICLES[dep][vKey];
      const contingency = pax * 500;
      const rawSelling = (hotelCost + vehCost + contingency) * 1.20;
      const total = Math.round(rawSelling / 100) * 100;
      const perPerson = total / pax;
      const adv = Math.round(total * 0.5);
      const rem = total - adv;
      const payOpt = this.getPayOption(root);
      const payNow = payOpt === 'full' ? total : adv;

      const isProvisional = vKey === 'tt15';
      root.querySelector('#jyNotice').innerHTML = isProvisional
        ? `<div class="notice-box notice-box--amber">15-Seater Tempo Traveller rate is indicative and requires operator confirmation before payment.</div>` : '';
      if (payBtn) payBtn.style.display = isProvisional ? 'none' : 'inline-flex';

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>Passengers &amp; Rooms</span><span>${pax} Pax · ${rooms} Room(s) (2 Nights)</span></div>
        <div class="calc-line"><span>Selected Vehicle</span><span>${VEH_META[vKey].name}</span></div>
        <div class="calc-total"><span>Total Package Price</span><strong>${window.PY.inr(total)}</strong></div>
        <div style="font-size:12px;color:var(--muted);text-align:right;">${window.PY.inr(perPerson)} per person</div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(rem)}</strong></div>
        </div>
      `;
      return { custom: false, adults: Number(adultsEl.value) || 1, kids: Number(kidsEl.value) || 0, pax, rooms, dep, hCat, vName: VEH_META[vKey].name, total, perPerson, adv, rem, payOpt, payNow };
    };

    [adultsEl, kidsEl, depEl].forEach(e => e.addEventListener('input', () => { rebuildVehicleOptions(); update(); }));
    [hotelEl, vehEl].forEach(e => e.addEventListener('input', update));
    this.bindPayToggle(root, update);
    rebuildVehicleOptions();
    update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      window.PY.openWA([
        'Hello Paavan Yatra, I am interested in the Maharashtra 3 Jyotirlinga Yatra package.', '',
        'Departure City: ' + s.dep.toUpperCase(),
        'Travel Date: ' + (root.querySelector('#cDate').value || 'Flexible'),
        s.custom ? 'Passengers: ' + s.pax + ' (16+ Custom Bus / Multi-Vehicle Quote)' : 'Adults: ' + s.adults + ' | Children: ' + s.kids,
        s.custom ? '' : 'Hotel Category: ' + s.hCat.toUpperCase() + ' | Rooms Required: ' + s.rooms,
        s.custom ? '' : 'Selected Vehicle: ' + s.vName,
        s.custom ? '' : 'Total Package Price: ' + window.PY.inr(s.total),
        s.custom ? '' : 'Per Person Price: ' + window.PY.inr(s.perPerson),
        s.custom ? '' : '50% Advance Amount: ' + window.PY.inr(s.adv),
        s.custom ? '' : 'Remaining Payment After Hotel Check-in: ' + window.PY.inr(s.rem), '',
        'Please share availability and booking details.'
      ].filter(Boolean).join('\n'));
    });

    root.querySelector('#btnPayNow').addEventListener('click', () => {
      const s = update();
      if (s.custom) return;
      const name = root.querySelector('#cName').value.trim();
      const phone = root.querySelector('#cPhone').value.trim();
      if (!name || !phone) { alert('Please enter your Name and Phone Number.'); return; }
      window.PY_PAYMENT.startCheckout({
        packageId: '3-jyotirlinga-yatra', packageName: 'Maharashtra 3 Jyotirlinga Yatra (2N/3D)',
        customerName: name, customerPhone: phone, customerEmail: root.querySelector('#cEmail').value.trim(),
        paymentOption: s.payOpt, payNowAmount: s.payNow, clientEstimatedTotal: s.total
      });
    });
  },

  // ── 8 & 9. DIVEAGAR 1N/2D & 2N/3D (INDIVIDUAL PASSENGER SELECTOR) ──
  diveagar(root, variant) {
    const NIGHTS = variant === '1n2d' ? 1 : 2;
    const HOTEL_RATES = { standard: 1700, premium: 3500, luxury: 5000 };
    const VEH_RATES = variant === '1n2d'
      ? { mumbai: { sedan: 11000, ertiga: 14000 }, pune: { sedan: 9500, ertiga: 12500 } }
      : { mumbai: { sedan: 15000, ertiga: 19000 }, pune: { sedan: 12500, ertiga: 16500 } };

    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-row-2">
        <div class="form-group"><label for="dvDep">Departure City</label><select id="dvDep" class="form-control"><option value="mumbai">Mumbai</option><option value="pune">Pune</option></select></div>
        <div class="form-group"><label for="dvPax">Number of Passengers</label>
          <input id="dvPax" type="number" class="form-control" min="1" step="1" value="2">
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-group"><label for="dvHotel">Hotel Category</label>
          <select id="dvHotel" class="form-control"><option value="standard">Standard Hotel</option><option value="premium">Premium Hotel</option><option value="luxury">Luxury Hotel</option></select>
        </div>
        <div class="form-group"><label for="dvVeh">Vehicle</label>
          <select id="dvVeh" class="form-control">
            <option value="sedan">Sedan (Up to 4 pax)</option>
            <option value="ertiga">Ertiga SUV (Up to 6 pax)</option>
          </select>
        </div>
      </div>
      <div id="dvNotice"></div>
      ${this.sharedPaymentBlock(true)}
    `;

    const paxEl = root.querySelector('#dvPax');
    const vehEl = root.querySelector('#dvVeh');

    const update = () => {
      const dep = root.querySelector('#dvDep').value;
      const pax = Math.max(1, Math.floor(Number(paxEl.value) || 1));
      const hotel = root.querySelector('#dvHotel').value;
      const payBtn = root.querySelector('#btnPayNow');
      const noticeEl = root.querySelector('#dvNotice');

      if (pax > 6) {
        noticeEl.innerHTML = '';
        root.querySelector('#calcSummary').innerHTML = `<div class="notice-box notice-box--amber"><strong>Contact us for a customised group quotation.</strong> Groups above 6 passengers require a custom vehicle and room arrangement.</div>`;
        if (payBtn) payBtn.style.display = 'none';
        return { custom: true, dep, pax };
      }

      if (payBtn) payBtn.style.display = 'inline-flex';
      const sedanOpt = vehEl.querySelector('option[value="sedan"]');
      if (pax > 4) {
        sedanOpt.disabled = true;
        if (vehEl.value === 'sedan') vehEl.value = 'ertiga';
        noticeEl.innerHTML = `<div class="notice-box notice-box--blue">Ertiga SUV selected automatically as Sedan accommodates up to 4 passengers.</div>`;
      } else {
        sedanOpt.disabled = false;
        noticeEl.innerHTML = '';
      }

      const veh = vehEl.value;
      const rooms = Math.ceil(pax / 2);
      const hotelCost = HOTEL_RATES[hotel] * NIGHTS * rooms;
      const vehCost = VEH_RATES[dep][veh];
      const lunchCost = 200 * pax;
      const contingency = 300 * pax;
      const rawSelling = (hotelCost + vehCost + lunchCost + contingency) * 1.20;
      const total = Math.round(rawSelling / 100) * 100;
      const perPerson = total / pax;
      const adv = Math.round(total * 0.5);
      const rem = total - adv;
      const payOpt = this.getPayOption(root);
      const payNow = payOpt === 'full' ? total : adv;

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>Rooms Required (Double Sharing)</span><span>${rooms} Room(s) × ${NIGHTS} Night(s)</span></div>
        <div class="calc-line"><span>Selected Vehicle</span><span>${veh === 'sedan' ? 'Sedan' : 'Ertiga SUV'}</span></div>
        <div class="calc-total"><span>Total Package (${pax} pax)</span><strong>${window.PY.inr(total)}</strong></div>
        <div style="font-size:12px;color:var(--muted);text-align:right;">${window.PY.inr(perPerson)} per person</div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(rem)}</strong></div>
        </div>
      `;
      return { custom: false, dep, pax, rooms, hotel, veh: veh === 'sedan' ? 'Sedan' : 'Ertiga SUV', total, perPerson, adv, rem, payOpt, payNow };
    };

    root.querySelectorAll('input, select').forEach(e => e.addEventListener('input', update));
    this.bindPayToggle(root, update);
    update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      window.PY.openWA([
        'Hello Paavan Yatra, I am interested in the ' + (variant === '1n2d' ? '1 Night / 2 Days' : '2 Nights / 3 Days') + ' Diveagar package.',
        'Departure: ' + s.dep.toUpperCase(),
        'Passengers: ' + s.pax,
        s.custom ? 'Group Size: Above 6 passengers (Customised group quotation requested)' : 'Hotel Category: ' + s.hotel.toUpperCase(),
        s.custom ? '' : 'Rooms Required: ' + s.rooms,
        s.custom ? '' : 'Vehicle: ' + s.veh,
        s.custom ? '' : 'Total Package Price: ' + window.PY.inr(s.total),
        s.custom ? '' : 'Per Person Price: ' + window.PY.inr(s.perPerson),
        'Please share availability and booking details.'
      ].filter(Boolean).join('\n'));
    });

    root.querySelector('#btnPayNow').addEventListener('click', () => {
      const s = update();
      if (s.custom) return;
      const name = root.querySelector('#cName').value.trim();
      const phone = root.querySelector('#cPhone').value.trim();
      if (!name || !phone) { alert('Please enter your Name and Phone Number.'); return; }
      window.PY_PAYMENT.startCheckout({
        packageId: 'diveagar-' + variant, packageName: 'Diveagar Coastal Package (' + variant.toUpperCase() + ')',
        customerName: name, customerPhone: phone, customerEmail: root.querySelector('#cEmail').value.trim(),
        paymentOption: s.payOpt, payNowAmount: s.payNow, clientEstimatedTotal: s.total
      });
    });
  },

  // ── 10. GOA HIGHLIGHTS (3N/4D) — AIRPORTS + RAILWAY STATIONS + AC/NON-AC ──
  goaHighlights(root) {
    const SELLING_2A = {
      standard: { sedan: 18000, ertiga: 19500, innova: 22500 },
      premium:  { sedan: 25000, ertiga: 26500, innova: 30000 },
      luxury:   { sedan: 36000, ertiga: 37500, innova: 40500 }
    };
    const HOTEL_NIGHT = { standard: 2000, premium: 4000, luxury: 7000 };
    const VEH_TOTAL = { sedan: 8200, ertiga: 9300, innova: 11900 };
    const TRANSFER_OPTS = `
      <option value="dabolim">Dabolim Airport (GOI)</option>
      <option value="mopa">Mopa Airport (GOX)</option>
      <option value="thivim">Thivim Railway Station</option>
      <option value="karmali">Karmali Railway Station</option>
      <option value="madgaon">Madgaon Railway Station</option>
      <option value="vasco">Vasco Railway Station</option>
    `;

    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-group"><label for="ghCat">Package Category</label>
        <select id="ghCat" class="form-control">
          <option value="standard">Standard – Fully Non-AC (Hotel &amp; Vehicle)</option>
          <option value="premium">Premium – Fully AC (Hotel &amp; Vehicle)</option>
          <option value="luxury">Luxury – 3-Star Fully AC (Hotel &amp; Vehicle)</option>
        </select>
      </div>
      <div class="form-row-2">
        <div class="form-group"><label for="ghPick">Arrival Pickup Point</label><select id="ghPick" class="form-control">${TRANSFER_OPTS}</select></div>
        <div class="form-group"><label for="ghDrop">Departure Drop Point</label><select id="ghDrop" class="form-control">${TRANSFER_OPTS}</select></div>
      </div>
      <div class="form-row-2">
        <div class="form-group"><label for="ghAdults">Adults (Min 2)</label><input id="ghAdults" type="number" class="form-control" min="2" value="2"></div>
        <div class="form-group"><label for="ghKids">Children</label><input id="ghKids" type="number" class="form-control" min="0" max="8" value="0"></div>
      </div>
      <div id="ghChildAges"></div>
      <div class="form-group"><label for="ghVeh">Private Vehicle</label>
        <select id="ghVeh" class="form-control"><option value="sedan">Sedan (Default, up to 4 pax)</option><option value="ertiga">Ertiga (Up to 6 pax)</option><option value="innova">Innova Crysta (Up to 7 pax)</option></select>
      </div>
      <div class="form-group"><label>Optional Goa Activities (Quoted Separately)</label>
        <label class="check-card"><input type="checkbox" class="gh-act" value="Mandovi River Cruise"><span>Mandovi River Cruise</span></label>
        <label class="check-card"><input type="checkbox" class="gh-act" value="Dolphin Trip"><span>Dolphin Trip</span></label>
        <label class="check-card"><input type="checkbox" class="gh-act" value="Water Sports"><span>Water Sports</span></label>
        <label class="check-card"><input type="checkbox" class="gh-act" value="Snow Park"><span>Snow Park</span></label>
      </div>
      <div id="ghNotice"></div>
      ${this.sharedPaymentBlock(true)}
    `;

    const childEl = root.querySelector('#ghKids');
    const childBox = root.querySelector('#ghChildAges');

    const update = () => {
      const cat = root.querySelector('#ghCat').value;
      const pick = root.querySelector('#ghPick').value;
      const drop = root.querySelector('#ghDrop').value;
      const adults = Math.max(2, Number(root.querySelector('#ghAdults').value) || 2);
      const kids = Math.max(0, Number(childEl.value) || 0);
      const veh = root.querySelector('#ghVeh').value;
      const rooms = Math.ceil(adults / 2);
      const payBtn = root.querySelector('#btnPayNow');

      let total;
      if (adults === 2 && rooms === 1 && pick === 'dabolim' && drop === 'dabolim') {
        total = SELLING_2A[cat][veh];
      } else {
        const hCost = HOTEL_NIGHT[cat] * 3 * rooms;
        const tCost = VEH_TOTAL[veh];
        total = Math.round(((hCost + tCost) * 1.25) / 100) * 100;
      }

      const needsManual = pick !== 'dabolim' || drop !== 'dabolim' || kids > 0;
      root.querySelector('#ghNotice').innerHTML = needsManual
        ? `<div class="notice-box notice-box--amber"><strong>Manual Confirmation Required:</strong> ${(pick !== 'dabolim' || drop !== 'dabolim') ? 'Mopa Airport / Railway Station transfer rates require operator confirmation. ' : ''}${kids > 0 ? 'Child pricing is quoted manually based on child ages.' : ''}</div>` : '';
      if (payBtn) payBtn.style.display = needsManual ? 'none' : 'inline-flex';

      const adv = Math.round(total * 0.5);
      const rem = total - adv;
      const payOpt = this.getPayOption(root);
      const payNow = payOpt === 'full' ? total : adv;

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>Rooms (${rooms} × 3 Nights · Breakfast Incl.)</span><span>${cat === 'standard' ? 'Standard Non-AC' : cat === 'premium' ? 'Premium AC' : 'Luxury 3-Star AC'}</span></div>
        <div class="calc-total"><span>Estimated Total (${adults} Adults)</span><strong>${window.PY.inr(total)}</strong></div>
        <div style="font-size:12px;color:var(--muted);text-align:right;">${window.PY.inr(total / adults)} per adult</div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(rem)}</strong></div>
        </div>
      `;
      return { cat, pick: root.querySelector('#ghPick').selectedOptions[0].text, drop: root.querySelector('#ghDrop').selectedOptions[0].text, adults, kids, veh, rooms, total, adv, rem, payOpt, payNow };
    };

    childEl.addEventListener('input', () => { this.renderChildAgeInputs(childBox, childEl.value); update(); });
    root.querySelectorAll('input, select').forEach(e => e.addEventListener('input', update));
    this.bindPayToggle(root, update);
    update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      const acts = [...root.querySelectorAll('.gh-act:checked')].map(c => c.value);
      window.PY.openWA([
        'Hello Paavan Yatra!', '',
        'Enquiry for: Goa Highlights (3N/4D)',
        'Category: ' + s.cat.toUpperCase(),
        'Pickup: ' + s.pick + ' | Drop: ' + s.drop,
        'Adults: ' + s.adults + (s.kids ? ' | Children: ' + s.kids : ''),
        'Vehicle: ' + s.veh.toUpperCase() + ' | Rooms: ' + s.rooms,
        acts.length ? 'Optional Activities: ' + acts.join(', ') : '',
        'Estimated Total: ' + window.PY.inr(s.total),
        '50% Advance: ' + window.PY.inr(s.adv)
      ].filter(Boolean).join('\n'));
    });

    root.querySelector('#btnPayNow').addEventListener('click', () => {
      const s = update();
      const name = root.querySelector('#cName').value.trim();
      const phone = root.querySelector('#cPhone').value.trim();
      if (!name || !phone) { alert('Please enter your Name and Phone Number.'); return; }
      window.PY_PAYMENT.startCheckout({
        packageId: 'goa-highlights', packageName: 'Goa Highlights (3N/4D)',
        customerName: name, customerPhone: phone, customerEmail: root.querySelector('#cEmail').value.trim(),
        paymentOption: s.payOpt, payNowAmount: s.payNow, clientEstimatedTotal: s.total
      });
    });
  },

  // ── 11. GOA COMPLETE TOUR (4N/5D) — PRELIMINARY SELLING PRICES + UPGRADES ──
  goaComplete(root) {
    const BASE_2A = { standard: 24998, premium: 34998, luxury: 49998 };
    const VEH_UP_PP = { sedan: 0, ertiga: 1000, innova: 2500 };
    const TRANSFER_OPTS = `
      <option value="dabolim">Dabolim Airport (GOI)</option>
      <option value="mopa">Mopa Airport (GOX)</option>
      <option value="thivim">Thivim Railway Station</option>
      <option value="karmali">Karmali Railway Station</option>
      <option value="madgaon">Madgaon Railway Station</option>
      <option value="vasco">Vasco Railway Station</option>
    `;

    root.innerHTML = `
      ${this.sharedCustomerFields()}
      <div class="form-group"><label for="gcCat">Package Category (2N North + 2N South Goa)</label>
        <select id="gcCat" class="form-control">
          <option value="standard">Standard – Fully Non-AC (₹12,499/pp for 2A)</option>
          <option value="premium">Premium – Fully AC (₹17,499/pp for 2A)</option>
          <option value="luxury">Luxury – 3-Star Fully AC (₹24,999/pp for 2A)</option>
        </select>
      </div>
      <div class="form-row-2">
        <div class="form-group"><label for="gcPick">Arrival Pickup Point</label><select id="gcPick" class="form-control">${TRANSFER_OPTS}</select></div>
        <div class="form-group"><label for="gcDrop">Departure Drop Point</label><select id="gcDrop" class="form-control">${TRANSFER_OPTS}</select></div>
      </div>
      <div class="form-row-2">
        <div class="form-group"><label for="gcAdults">Adults (Min 2)</label><input id="gcAdults" type="number" class="form-control" min="2" value="2"></div>
        <div class="form-group"><label for="gcKids">Children</label><input id="gcKids" type="number" class="form-control" min="0" max="8" value="0"></div>
      </div>
      <div id="gcChildAges"></div>
      <div class="form-group"><label for="gcVeh">Vehicle Selection</label>
        <select id="gcVeh" class="form-control">
          <option value="sedan">Sedan (Included)</option>
          <option value="ertiga">Ertiga (+₹1,000 / person)</option>
          <option value="innova">Innova Crysta (+₹2,500 / person)</option>
        </select>
      </div>
      <div class="form-group"><label>Optional Goa Activities (Quoted Separately)</label>
        <label class="check-card"><input type="checkbox" class="gc-act" value="Mandovi River Cruise"><span>Mandovi River Cruise</span></label>
        <label class="check-card"><input type="checkbox" class="gc-act" value="Dolphin Trip"><span>Dolphin Trip</span></label>
        <label class="check-card"><input type="checkbox" class="gc-act" value="Water Sports"><span>Water Sports</span></label>
        <label class="check-card"><input type="checkbox" class="gc-act" value="Snow Park"><span>Snow Park</span></label>
      </div>
      <div class="notice-box notice-box--amber">
        <strong>Preliminary Estimate:</strong> South Goa sightseeing, hotel transfers &amp; Mopa/Railway routes are subject to final supplier confirmation via WhatsApp before booking payment.
      </div>
      ${this.sharedPaymentBlock(false)}
    `;

    const childEl = root.querySelector('#gcKids');
    const childBox = root.querySelector('#gcChildAges');

    const update = () => {
      const cat = root.querySelector('#gcCat').value;
      const adults = Math.max(2, Number(root.querySelector('#gcAdults').value) || 2);
      const kids = Math.max(0, Number(childEl.value) || 0);
      const veh = root.querySelector('#gcVeh').value;
      const rooms = Math.ceil(adults / 2);
      const perAdultBase = BASE_2A[cat] / 2;
      const total = (adults * perAdultBase) + (adults * VEH_UP_PP[veh]);
      const adv = Math.round(total * 0.5);
      const rem = total - adv;

      root.querySelector('#calcSummary').innerHTML = `
        <div class="calc-line"><span>Stay Configuration</span><span>${rooms} Room(s) × 4 Nights (${cat.toUpperCase()})</span></div>
        <div class="calc-line"><span>Vehicle</span><span>${veh.toUpperCase()}</span></div>
        <div class="calc-total"><span>Preliminary Total (${adults} Adults)</span><strong>${window.PY.inr(total)}</strong></div>
        <div style="font-size:12px;color:var(--muted);text-align:right;">${window.PY.inr(total / adults)} per adult</div>
        <div class="calc-split">
          <div><span>50% Advance</span><strong>${window.PY.inr(adv)}</strong></div>
          <div><span>50% After Check-in</span><strong>${window.PY.inr(rem)}</strong></div>
        </div>
      `;
      return { cat, adults, kids, rooms, veh, total, adv, rem, pick: root.querySelector('#gcPick').selectedOptions[0].text, drop: root.querySelector('#gcDrop').selectedOptions[0].text };
    };

    childEl.addEventListener('input', () => { this.renderChildAgeInputs(childBox, childEl.value); update(); });
    root.querySelectorAll('input, select').forEach(e => e.addEventListener('input', update));
    update();

    root.querySelector('#btnEnquireWA').addEventListener('click', () => {
      const s = update();
      const acts = [...root.querySelectorAll('.gc-act:checked')].map(c => c.value);
      window.PY.openWA([
        'Hello Paavan Yatra!', '',
        'Enquiry for: Goa Complete Tour (4N/5D — 2N North + 2N South)',
        'Category: ' + s.cat.toUpperCase(),
        'Pickup: ' + s.pick + ' | Drop: ' + s.drop,
        'Adults: ' + s.adults + (s.kids ? ' | Children: ' + s.kids : '') + ' | Rooms: ' + s.rooms,
        'Vehicle: ' + s.veh.toUpperCase(),
        acts.length ? 'Optional Activities: ' + acts.join(', ') : '',
        'Preliminary Total: ' + window.PY.inr(s.total) + ' (50% Advance: ' + window.PY.inr(s.adv) + ')',
        'Please share confirmed supplier availability and final quotation.'
      ].filter(Boolean).join('\n'));
    });
  }
};
