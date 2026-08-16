/**
 * auth.js — Authentication helpers: bcrypt password hashing and JWT management
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// In production this should be an environment variable
const JWT_SECRET = process.env.JWT_SECRET || 'taskflow-super-secret-jwt-key-2024-changeme-in-prod';
const JWT_EXPIRES_IN = '7d'; // Tokens valid for 7 days
const BCRYPT_ROUNDS = 10;

// ─── Password helpers ─────────────────────────────────────────────────────────

async function hashPassword(plainText) {
  return bcrypt.hash(plainText, BCRYPT_ROUNDS);
}

async function verifyPassword(plainText, hash) {
  return bcrypt.compare(plainText, hash);
}

// ─── JWT helpers ──────────────────────────────────────────────────────────────

function generateToken(userId) {
  return jwt.sign({ sub: userId, iat: Date.now() }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// ─── Express middleware ───────────────────────────────────────────────────────

function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  const token = header.slice(7); // strip "Bearer "
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  req.userId = payload.sub;
  next();
}

// ─── Input validators ─────────────────────────────────────────────────────────

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());
}

function validatePassword(password) {
  // Minimum 8 chars
  return typeof password === 'string' && password.length >= 8;
}

function sanitizeString(str, maxLen = 500) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, maxLen);
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  authMiddleware,
  validateEmail,
  validatePassword,
  sanitizeString,
};
