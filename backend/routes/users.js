const express = require('express');
const router = express.Router();
const pool = require('../db');

const NAME_MAX_LENGTH = 75;
const EMAIL_MAX_LENGTH = 255;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PHONE_DIGITS = 10;

function isBlank(value) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '')
  );
}

/**
 * Validates a name field and returns the trimmed value. Mirrors the varchar(75)
 * limits of the users table so oversized input is rejected before MySQL does it.
 */
function parseName(value, field, errors) {
  if (isBlank(value) || typeof value !== 'string') {
    errors.push(`${field} is required`);
    return null;
  }

  const name = value.trim();

  if (name.length > NAME_MAX_LENGTH) {
    errors.push(`${field} must be at most ${NAME_MAX_LENGTH} characters`);
    return null;
  }

  return name;
}

/**
 * Returns the canonical YYYY-MM-DD string, or null when the value is not a real
 * calendar date. Both format and calendar validity are checked: a regex alone
 * would accept 2026-02-31.
 */
function parseDateOnly(value) {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!DATE_PATTERN.test(trimmed)) return null;

  const [year, month, day] = trimmed.split('-').map(Number);

  // MySQL DATE supports 1000-01-01 through 9999-12-31.
  if (year < 1000) return null;

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return trimmed;
}

/**
 * Emails are stored trimmed and lower-cased so the same address can never be
 * registered twice by changing its casing or adding surrounding whitespace.
 */
function parseEmail(value, errors) {
  if (isBlank(value)) return null;

  if (typeof value !== 'string') {
    errors.push('email must be a string');
    return null;
  }

  const email = value.trim().toLowerCase();

  if (email.length > EMAIL_MAX_LENGTH) {
    errors.push(`email must be at most ${EMAIL_MAX_LENGTH} characters`);
    return null;
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.push('email must be a valid email address');
    return null;
  }

  return email;
}

/**
 * Phones are stored as their last 10 digits, matching the frontend's
 * `normalizeIdentifier`. This makes "+91 98765-43210", "9876543210" and
 * "09876543210" the same identity rather than three separate accounts.
 */
function parsePhone(value, errors) {
  if (isBlank(value)) return null;

  if (typeof value !== 'string' && typeof value !== 'number') {
    errors.push('phone must be a string');
    return null;
  }

  const digits = String(value).replace(/\D/g, '');

  if (digits.length < MIN_PHONE_DIGITS) {
    errors.push(`phone must contain at least ${MIN_PHONE_DIGITS} digits`);
    return null;
  }

  return digits.slice(-MIN_PHONE_DIGITS);
}

function parseDateOfBirth(value, errors) {
  if (isBlank(value)) {
    errors.push('dob is required');
    return null;
  }

  const dob = parseDateOnly(value);

  if (!dob) {
    errors.push('dob must be a valid date in YYYY-MM-DD format');
    return null;
  }

  const today = new Date().toISOString().split('T')[0];
  if (dob > today) {
    errors.push('dob cannot be in the future');
    return null;
  }

  return dob;
}

function normalizeIdentifier(value) {
  const raw = typeof value === 'string' ? value.trim() : String(value ?? '').trim();
  if (!raw) return { type: null, email: null, phone: null, normalized: null };

  if (raw.includes('@')) {
    const errors = [];
    const email = parseEmail(raw, errors);
    return { type: 'email', email, phone: null, normalized: email };
  }

  const errors = [];
  const phone = parsePhone(raw, errors);
  return { type: 'phone', email: null, phone, normalized: phone };
}

function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    first_name: row.first_name,
    last_name: row.last_name,
    dob: row.dob,
    email: row.email ?? null,
    phone: row.phone ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function findExistingUser(column, value) {
  if (!value) return null;

  const [rows] = await pool.execute(
    `SELECT id FROM users WHERE ${column} = ? LIMIT 1`,
    [value]
  );

  return rows[0] ?? null;
}

const USER_SELECT = `
  SELECT id, first_name, last_name,
         DATE_FORMAT(dob, '%Y-%m-%d') AS dob,
         email, phone, created_at, updated_at
  FROM users
`;

async function findUserByIdentity({ email, phone }) {
  if (email) {
    const [rows] = await pool.execute(`${USER_SELECT} WHERE email = ? LIMIT 1`, [email]);
    if (rows[0]) return rows[0];
  }
  if (phone) {
    const [rows] = await pool.execute(`${USER_SELECT} WHERE phone = ? LIMIT 1`, [phone]);
    if (rows[0]) return rows[0];
  }
  return null;
}

// GET /api/users/lookup?identifier=...
//
// Looks up an existing user by email or phone (same normalization as signup).
// Used by the unified auth modal to decide between login and signup without
// relying on client-side localStorage. Returns only non-sensitive profile data.
router.get('/lookup', async (req, res) => {
  const rawIdentifier = typeof req.query.identifier === 'string' ? req.query.identifier : '';

  if (!rawIdentifier.trim()) {
    return res.status(400).json({ success: false, error: 'identifier is required' });
  }

  const identity = normalizeIdentifier(rawIdentifier);
  if (!identity.normalized) {
    const message =
      identity.type === 'email'
        ? 'Please enter a valid email address.'
        : 'Please enter a valid phone number.';
    return res.status(400).json({ success: false, error: message });
  }

  try {
    const column = identity.type === 'email' ? 'email' : 'phone';
    const [rows] = await pool.execute(
      `${USER_SELECT} WHERE ${column} = ? LIMIT 1`,
      [identity.normalized]
    );

    const user = rows[0] ? formatUser(rows[0]) : null;
    return res.json({
      success: true,
      data: {
        exists: Boolean(user),
        user,
        identifier: {
          type: identity.type,
          value: identity.normalized,
        },
      },
    });
  } catch (error) {
    console.error('Error looking up user:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error while checking the account.',
    });
  }
});

// POST /api/users
//
// Creates a user from the existing signup flow. Dummy authentication is kept:
// no OTP, token or session is issued here, and `password_hash` is deliberately
// left NULL because the current client-side flow does not persist passwords.
// Real authentication will need the frontend to send a password and this route
// to hash it (e.g. bcrypt) before storing it.
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const errors = [];

  const firstName = parseName(body.first_name, 'first_name', errors);
  const lastName = parseName(body.last_name, 'last_name', errors);
  const dob = parseDateOfBirth(body.dob, errors);
  const email = parseEmail(body.email, errors);
  const phone = parsePhone(body.phone, errors);

  if (!email && !phone) {
    errors.push('Either email or phone is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }

  try {
    // Friendly duplicate checks. The unique indexes on `email` and `phone` are
    // still the real guarantee and are handled below to cover the race where
    // two requests pass these checks at the same time.
    const existingEmail = await findExistingUser('email', email);
    const existingPhone = await findExistingUser('phone', phone);

    if (existingEmail || existingPhone) {
      const conflicts = [];
      if (existingEmail) conflicts.push('email');
      if (existingPhone) conflicts.push('phone');

      // For the unified dev-auth flow, treat a duplicate create as "account exists"
      // and return the existing profile so the client can sign in instead of showing
      // a duplicate-account error. Real OTP verification will replace this behavior.
      const existing = await findUserByIdentity({ email, phone });
      if (existing) {
        return res.status(200).json({
          success: true,
          data: formatUser(existing),
          existing: true,
          fields: conflicts,
        });
      }

      return res.status(409).json({
        success: false,
        error: `An account with this ${conflicts.join(' and ')} already exists.`,
        fields: conflicts,
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO users (first_name, last_name, dob, email, phone)
       VALUES (?, ?, ?, ?, ?)`,
      [firstName, lastName, dob, email, phone]
    );

    const [rows] = await pool.execute(
      `${USER_SELECT} WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({ success: true, data: formatUser(rows[0]) });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      // Race condition: another request created the user between the check and insert.
      // Return the existing user so the unified dev-auth flow can continue gracefully.
      try {
        const existing = await findUserByIdentity({ email, phone });
        if (existing) {
          return res.status(200).json({
            success: true,
            data: formatUser(existing),
            existing: true,
          });
        }
      } catch (lookupError) {
        console.error('Error resolving duplicate user after race:', lookupError);
      }
      return res.status(409).json({
        success: false,
        error: 'An account with this email or phone number already exists.',
      });
    }

    console.error('Error creating user:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error while creating the user.',
    });
  }
});

module.exports = router;
