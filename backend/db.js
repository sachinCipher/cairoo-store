
/**
 * CAIROO — Backend SQLite Database Layer
 * Powered by Node.js native DatabaseSync (node:sqlite)
 */

const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const crypto = require('node:crypto');

const dbPath = path.join(__dirname, 'data', 'enzo.db');
const db = new DatabaseSync(dbPath);

// Enable WAL mode for high performance
db.exec('PRAGMA journal_mode = WAL;');

// Initialize database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT,
    name TEXT NOT NULL,
    gender TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL,
    image TEXT NOT NULL,
    description TEXT,
    material TEXT,
    finish TEXT,
    sizes TEXT,
    active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    admin_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS store_reviews (
    id TEXT PRIMARY KEY,
    reviewer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    email_verified INTEGER NOT NULL DEFAULT 0,
    verification_token_hash TEXT,
    verification_expires_at TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TEXT NOT NULL,
    verified_at TEXT,
    moderated_at TEXT,
    UNIQUE (email)
  );
`);

// Password security utilities
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');

  const hash = crypto
    .pbkdf2Sync(password, salt, 100000, 64, 'sha512')
    .toString('hex');

  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const calculated = crypto
    .pbkdf2Sync(password, salt, 100000, 64, 'sha512')
    .toString('hex');

  const calculatedBuffer = Buffer.from(calculated, 'hex');
  const expectedBuffer = Buffer.from(expectedHash, 'hex');

  if (calculatedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(calculatedBuffer, expectedBuffer);
}

// Generate secure session token
function generateSessionToken(adminId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();

  const expires = new Date(
    now.getTime() + 7 * 24 * 60 * 60 * 1000
  );

  const stmt = db.prepare(`
    INSERT INTO sessions (token, admin_id, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(
    token,
    adminId,
    now.toISOString(),
    expires.toISOString()
  );

  return token;
}

function validateSessionToken(token) {
  if (!token) return null;

  const stmt = db.prepare(`
    SELECT s.token, s.admin_id, s.expires_at, a.username
    FROM sessions s
    JOIN admins a ON s.admin_id = a.id
    WHERE s.token = ?
  `);

  const session = stmt.get(token);

  if (!session) return null;

  if (new Date(session.expires_at) < new Date()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }

  return session;
}

function revokeSessionToken(token) {
  if (!token) return;

  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

// Initialize the default admin account only when no admin exists.
// No demo products are automatically inserted.
function initSeed() {
  const adminCount = db
    .prepare('SELECT COUNT(*) AS count FROM admins')
    .get().count;

  if (adminCount === 0) {
    const { salt, hash } = hashPassword('admin123');

    const insertAdmin = db.prepare(`
      INSERT INTO admins (
        id, username, password_hash, salt, created_at
      )
      VALUES (?, ?, ?, ?, ?)
    `);

    insertAdmin.run(
      'admin-' + crypto.randomBytes(4).toString('hex'),
      'admin',
      hash,
      salt,
      new Date().toISOString()
    );

    console.log(
      '[Database] Created default admin account.'
    );
  }
}

initSeed();

module.exports = {
  db,
  hashPassword,
  verifyPassword,
  generateSessionToken,
  validateSessionToken,
  revokeSessionToken
};
