// Integration tests for the user registration route.
//
// These hit a real MySQL database and a real server process. Run from
// `backend/` with:
//
//   npm test
//
// SAFETY: these tests INSERT and DELETE rows. They refuse to run against a
// database whose name does not contain "test" unless writes are explicitly
// allowed:
//
//   PowerShell:  $env:USER_TEST_ALLOW_DB_WRITES = "true"; npm test
//   bash:        USER_TEST_ALLOW_DB_WRITES=true npm test
//
// Every row created by a run is tagged with a unique email marker and deleted
// in the `after` hook, even if an individual test fails.

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const BACKEND_DIR = path.join(__dirname, '..');
const PORT = Number(process.env.USER_TEST_PORT) || 5097;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const RUN_ID = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const ALLOW_DB_WRITES = process.env.USER_TEST_ALLOW_DB_WRITES === 'true';

let server;
let serverLog = '';
let db;
const createdUserIds = [];
const createdPhones = [];

// A 10-digit phone prefix unique to this run, with a per-test counter so each
// generated number stays distinct.
const PHONE_PREFIX = `9${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`;
let phoneCounter = 0;

function makeEmail(label) {
  return `user.${RUN_ID}.${label}@rentspark-test.example`.toLowerCase();
}

function makePhone() {
  phoneCounter += 1;
  return `${PHONE_PREFIX}${String(phoneCounter).padStart(3, '0')}`;
}

function assertSafeDatabase() {
  const database = process.env.DB_NAME || '';
  const isTestDatabase = /test/i.test(database);

  if (!ALLOW_DB_WRITES && !isTestDatabase) {
    throw new Error(
      `Refusing to run user integration tests against database "${database}".\n` +
        'These tests INSERT and DELETE rows. Point DB_NAME at a dedicated test ' +
        'database, or set USER_TEST_ALLOW_DB_WRITES=true to explicitly allow writes.'
    );
  }
}

function userPayload(overrides = {}) {
  return {
    first_name: 'Test',
    last_name: 'User',
    dob: '1995-04-12',
    email: makeEmail('default'),
    phone: makePhone(),
    ...overrides,
  };
}

async function postUser(payload) {
  const response = await fetch(`${BASE_URL}/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (body?.success && body?.data?.id) {
    createdUserIds.push(body.data.id);
    if (body.data.phone) createdPhones.push(body.data.phone);
  }

  return { status: response.status, body };
}

async function lookupUser(identifier) {
  const response = await fetch(
    `${BASE_URL}/api/users/lookup?identifier=${encodeURIComponent(identifier)}`
  );

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  return { status: response.status, body };
}

async function findUserById(id) {
  const [[row]] = await db.query(
    `SELECT id, first_name, last_name,
            DATE_FORMAT(dob, '%Y-%m-%d') AS dob,
            email, phone, password_hash
     FROM users
     WHERE id = ?`,
    [id]
  );
  return row;
}

async function findUsersByEmail(email) {
  const [rows] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  return rows;
}

async function findUsersByPhone(phone) {
  const [rows] = await db.query('SELECT id FROM users WHERE phone = ?', [phone]);
  return rows;
}

async function cleanupTestData() {
  if (!db) return;

  const cleanupErrors = [];
  const ids = new Set(createdUserIds);

  try {
    const [rows] = await db.query('SELECT id FROM users WHERE email LIKE ?', [
      `user.${RUN_ID}.%`,
    ]);
    rows.forEach((row) => ids.add(row.id));
  } catch (error) {
    cleanupErrors.push(`email lookup: ${error.message}`);
  }

  try {
    if (createdPhones.length > 0) {
      const [rows] = await db.query('SELECT id FROM users WHERE phone IN (?)', [
        [...new Set(createdPhones)],
      ]);
      rows.forEach((row) => ids.add(row.id));
    }
  } catch (error) {
    cleanupErrors.push(`phone lookup: ${error.message}`);
  }

  if (ids.size > 0) {
    await db
      .query('DELETE FROM users WHERE id IN (?)', [[...ids]])
      .catch((error) => cleanupErrors.push(`users: ${error.message}`));
  }

  if (cleanupErrors.length > 0) {
    console.error(`User test cleanup was incomplete:\n- ${cleanupErrors.join('\n- ')}`);
  }
}

function waitForServerExit(timeoutMs) {
  return new Promise((resolve) => {
    if (!server || server.exitCode !== null) {
      resolve(false);
      return;
    }

    const timer = setTimeout(() => {
      server.removeListener('exit', onExit);
      resolve(true);
    }, timeoutMs);

    function onExit() {
      clearTimeout(timer);
      resolve(false);
    }

    server.once('exit', onExit);
  });
}

async function stopServer() {
  if (!server || server.exitCode !== null) return;

  server.kill();

  const timedOut = await waitForServerExit(5000);

  if (timedOut) {
    if (server.exitCode === null) server.kill('SIGKILL');
    await waitForServerExit(2000);
  }
}

before(async () => {
  assertSafeDatabase();

  console.log(`User tests target database "${process.env.DB_NAME}" on ${process.env.DB_HOST}`);

  server = spawn(process.execPath, ['server.js'], {
    cwd: BACKEND_DIR,
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  server.stdout.on('data', (chunk) => { serverLog += chunk.toString(); });
  server.stderr.on('data', (chunk) => { serverLog += chunk.toString(); });

  db = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
  });

  let ready = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`User test server exited early.\n${serverLog}`);
    }

    try {
      const response = await fetch(`${BASE_URL}/api/amenities`);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  if (!ready) {
    throw new Error(`User test server did not start.\n${serverLog}`);
  }
});

after(async () => {
  try {
    await cleanupTestData();
  } finally {
    await stopServer();
    if (db) await db.end().catch(() => {});
  }
});

test('creates a user and returns the database id and profile', async () => {
  const email = makeEmail('create');
  const phone = makePhone();

  const result = await postUser({
    first_name: '  Jane ',
    last_name: ' Doe  ',
    dob: '1995-04-12',
    email: `  ${email.toUpperCase()}  `,
    phone,
    password: 'plain-text-should-not-be-stored',
  });

  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.equal(result.body.success, true);
  assert.ok(Number.isInteger(result.body.data.id), 'id should be the database id');
  assert.equal(result.body.data.first_name, 'Jane');
  assert.equal(result.body.data.last_name, 'Doe');
  assert.equal(result.body.data.dob, '1995-04-12');
  assert.equal(result.body.data.email, email);
  assert.equal(result.body.data.phone, phone);

  const row = await findUserById(result.body.data.id);
  assert.ok(row, 'user should have been inserted');
  assert.equal(row.email, email.toLowerCase());
  assert.equal(row.phone, phone);

  // The dummy flow never persists a password, in any form.
  assert.equal(row.password_hash, null);
  assert.equal(JSON.stringify(row).includes('plain-text-should-not-be-stored'), false);
});

test('creates a user with only an email address', async () => {
  const email = makeEmail('email-only');
  const result = await postUser({
    first_name: 'Email',
    last_name: 'Only',
    dob: '1990-01-01',
    email,
    phone: null,
  });

  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.equal(result.body.data.email, email);
  assert.equal(result.body.data.phone, null);

  const row = await findUserById(result.body.data.id);
  assert.equal(row.email, email);
  assert.equal(row.phone, null);
});

test('creates a user with only a phone number and normalizes it to last 10 digits', async () => {
  const phone = makePhone();
  const formattedPhone = `+91 ${phone.slice(0, 5)}-${phone.slice(5)}`;

  const result = await postUser({
    first_name: 'Phone',
    last_name: 'Only',
    dob: '1990-01-01',
    phone: formattedPhone,
  });

  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.equal(result.body.data.email, null);
  assert.equal(result.body.data.phone, phone);

  const row = await findUserById(result.body.data.id);
  assert.equal(row.phone, phone);
  assert.equal(row.email, null);
});

test('rejects a signup missing the required fields and identity', async () => {
  const result = await postUser({});

  assert.equal(result.status, 400, JSON.stringify(result.body));
  assert.match(result.body.error, /first_name is required/);
  assert.match(result.body.error, /last_name is required/);
  assert.match(result.body.error, /dob is required/);
  assert.match(result.body.error, /Either email or phone is required/);
});

test('rejects an invalid email address', async () => {
  const result = await postUser(userPayload({ email: 'not-an-email' }));

  assert.equal(result.status, 400, JSON.stringify(result.body));
  assert.match(result.body.error, /email must be a valid email address/);
});

test('rejects an invalid phone number', async () => {
  const result = await postUser(userPayload({ email: null, phone: '12345' }));

  assert.equal(result.status, 400, JSON.stringify(result.body));
  assert.match(result.body.error, /phone must contain at least 10 digits/);
});

test('rejects an invalid date of birth', async () => {
  const invalid = await postUser(userPayload({ dob: '2026-02-31' }));
  assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
  assert.match(invalid.body.error, /dob must be a valid date/);

  const future = await postUser(userPayload({ dob: '2999-01-01' }));
  assert.equal(future.status, 400, JSON.stringify(future.body));
  assert.match(future.body.error, /dob cannot be in the future/);
});

test('prevents duplicate email addresses after normalization and returns the existing user', async () => {
  const email = makeEmail('duplicate-email');
  const first = await postUser(userPayload({ email, phone: makePhone() }));
  assert.equal(first.status, 201, JSON.stringify(first.body));

  const duplicate = await postUser(
    userPayload({ email: `  ${email.toUpperCase()}  `, phone: makePhone() })
  );

  assert.equal(duplicate.status, 200, JSON.stringify(duplicate.body));
  assert.equal(duplicate.body.success, true);
  assert.equal(duplicate.body.existing, true);
  assert.equal(duplicate.body.data.id, first.body.data.id);
  assert.deepEqual(duplicate.body.fields, ['email']);
  assert.equal(duplicate.body.error, undefined, 'unified flow must not show a duplicate-account message');

  const rows = await findUsersByEmail(email);
  assert.equal(rows.length, 1, 'the duplicate email must not create a second row');
});

test('prevents duplicate phone numbers after normalization and returns the existing user', async () => {
  const phone = makePhone();
  const first = await postUser(userPayload({ email: makeEmail('duplicate-phone'), phone }));
  assert.equal(first.status, 201, JSON.stringify(first.body));

  const duplicate = await postUser(
    userPayload({
      email: makeEmail('duplicate-phone-two'),
      phone: `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`,
    })
  );

  assert.equal(duplicate.status, 200, JSON.stringify(duplicate.body));
  assert.equal(duplicate.body.success, true);
  assert.equal(duplicate.body.existing, true);
  assert.equal(duplicate.body.data.id, first.body.data.id);
  assert.deepEqual(duplicate.body.fields, ['phone']);
  assert.equal(duplicate.body.error, undefined, 'unified flow must not show a duplicate-account message');

  const rows = await findUsersByPhone(phone);
  assert.equal(rows.length, 1, 'the duplicate phone must not create a second row');
});

test('lookup reports a new identifier before signup and the existing user afterwards', async () => {
  const email = makeEmail('lookup-new');
  const phone = makePhone();

  const before = await lookupUser(`  ${email.toUpperCase()}  `);
  assert.equal(before.status, 200, JSON.stringify(before.body));
  assert.equal(before.body.success, true);
  assert.equal(before.body.data.exists, false);
  assert.equal(before.body.data.user, null);
  assert.deepEqual(before.body.data.identifier, { type: 'email', value: email });

  const created = await postUser(
    userPayload({ email, phone, first_name: 'Lookup', last_name: 'Tester', dob: '1992-06-15' })
  );
  assert.equal(created.status, 201, JSON.stringify(created.body));

  const after = await lookupUser(`  ${email.toUpperCase()}  `);
  assert.equal(after.status, 200, JSON.stringify(after.body));
  assert.equal(after.body.data.exists, true);
  assert.equal(after.body.data.user.id, created.body.data.id);
  assert.equal(after.body.data.user.first_name, 'Lookup');
  assert.equal(after.body.data.user.last_name, 'Tester');
  assert.equal(after.body.data.user.dob, '1992-06-15');
  assert.equal(after.body.data.user.email, email);
  assert.equal(after.body.data.user.phone, phone);
  assert.equal(after.body.data.user.password_hash, undefined);

  const byPhone = await lookupUser(`+91 ${phone.slice(0, 5)}-${phone.slice(5)}`);
  assert.equal(byPhone.status, 200, JSON.stringify(byPhone.body));
  assert.equal(byPhone.body.data.exists, true);
  assert.equal(byPhone.body.data.user.id, created.body.data.id);
  assert.deepEqual(byPhone.body.data.identifier, { type: 'phone', value: phone });
});

test('lookup rejects a missing or invalid identifier', async () => {
  const missing = await lookupUser('   ');
  assert.equal(missing.status, 400, JSON.stringify(missing.body));
  assert.match(missing.body.error, /identifier is required/);

  const badEmail = await lookupUser('user@invalid');
  assert.equal(badEmail.status, 400, JSON.stringify(badEmail.body));
  assert.match(badEmail.body.error, /valid email/);

  const badPhone = await lookupUser('12345');
  assert.equal(badPhone.status, 400, JSON.stringify(badPhone.body));
  assert.match(badPhone.body.error, /valid phone number/);
});
