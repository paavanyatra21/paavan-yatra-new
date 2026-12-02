const fs = require('fs');
const path = require('path');

const BOOKINGS_PATH = path.join(__dirname, 'bookings.json');
const CONFIG_PATH = path.join(__dirname, '..', 'data', 'packages-config.json');

function readJson(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

module.exports = {
  getBookings() {
    return readJson(BOOKINGS_PATH, []);
  },
  saveBookings(list) {
    writeJson(BOOKINGS_PATH, list);
  },
  addBooking(record) {
    const all = this.getBookings();
    all.unshift(record);
    this.saveBookings(all);
    return record;
  },
  findBookingById(bookingId) {
    return this.getBookings().find(b => b.bookingId === bookingId);
  },
  findBookingByOrderId(orderId) {
    return this.getBookings().find(b => b.razorpayOrderId === orderId);
  },
  updateBooking(bookingId, patch) {
    const all = this.getBookings();
    const idx = all.findIndex(b => b.bookingId === bookingId);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...patch, updatedAt: new Date().toISOString() };
    this.saveBookings(all);
    return all[idx];
  },
  getConfig() {
    return readJson(CONFIG_PATH, { packages: {} });
  },
  saveConfig(cfg) {
    writeJson(CONFIG_PATH, cfg);
  }
};
