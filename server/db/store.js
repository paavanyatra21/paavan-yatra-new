const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const CONFIG_PATH = path.join(__dirname, '..', 'data', 'packages-config.json');
let pool;
let initPromise;

function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    });
  }
  return pool;
}

async function ensureSchema() {
  if (!initPromise) {
    initPromise = getPool().query(`
      CREATE TABLE IF NOT EXISTS bookings (
        booking_id TEXT PRIMARY KEY,
        razorpay_order_id TEXT UNIQUE,
        record JSONB NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS bookings_order_id_idx ON bookings (razorpay_order_id);
      CREATE INDEX IF NOT EXISTS bookings_created_at_idx ON bookings (created_at DESC);
    `).catch(err => { initPromise = null; throw err; });
  }
  return initPromise;
}

function readConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    return { packages: {} };
  }
}

module.exports = {
  async init() {
    await ensureSchema();
  },
  async getBookings() {
    await ensureSchema();
    const { rows } = await getPool().query('SELECT record FROM bookings ORDER BY created_at DESC');
    return rows.map(row => row.record);
  },
  async addBooking(record) {
    await ensureSchema();
    await getPool().query(
      'INSERT INTO bookings (booking_id, razorpay_order_id, record) VALUES ($1, $2, $3::jsonb)',
      [record.bookingId, record.razorpayOrderId || null, JSON.stringify(record)]
    );
    return record;
  },
  async findBookingById(bookingId) {
    await ensureSchema();
    const { rows } = await getPool().query('SELECT record FROM bookings WHERE booking_id = $1', [bookingId]);
    return rows[0]?.record || null;
  },
  async findBookingByOrderId(orderId) {
    await ensureSchema();
    const { rows } = await getPool().query('SELECT record FROM bookings WHERE razorpay_order_id = $1', [orderId]);
    return rows[0]?.record || null;
  },
  async updateBooking(bookingId, patch) {
    await ensureSchema();
    const current = await this.findBookingById(bookingId);
    if (!current) return null;
    const updated = { ...current, ...patch, updatedAt: new Date().toISOString() };
    await getPool().query('UPDATE bookings SET record = $2::jsonb, razorpay_order_id = $3 WHERE booking_id = $1', [
      bookingId, JSON.stringify(updated), updated.razorpayOrderId || null
    ]);
    return updated;
  },
  getConfig() {
    return readConfig();
  },
  saveConfig(cfg) {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
  }
};
