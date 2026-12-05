// Integration tests for the booking creation route.
//
// These hit a real MySQL database and a real server process, because the route
// relies on transactions and `SELECT ... FOR UPDATE`. Run from `backend/` with:
//
//   npm test
//
// SAFETY: these tests INSERT and DELETE rows. They refuse to run against a
// database whose name does not contain "test" unless writes are explicitly
// allowed:
//
//   PowerShell:  $env:BOOKING_TEST_ALLOW_DB_WRITES = "true"; npm test
//   bash:        BOOKING_TEST_ALLOW_DB_WRITES=true npm test
//
// Every row created by a run is tagged with a unique marker and deleted in the
// `after` hook, even if an individual test fails. A hard process crash can
// still leave rows behind; the marker makes manual cleanup straightforward:
//
//   DELETE FROM bookings WHERE property_id IN
//     (SELECT id FROM properties WHERE title LIKE 'Booking test %');
//   DELETE FROM properties WHERE title LIKE 'Booking test %';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const BACKEND_DIR = path.join(__dirname, '..');
const PORT = Number(process.env.BOOKING_TEST_PORT) || 5098;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const RUN_MARKER = `Booking test ${Date.now()}-${Math.random().toString(16).slice(2)}`;
const ALLOW_DB_WRITES = process.env.BOOKING_TEST_ALLOW_DB_WRITES === 'true';

let server;
let serverLog = '';
let db;
const createdPropertyIds = [];
const createdBookingIds = [];

function assertSafeDatabase() {
  const database = process.env.DB_NAME || '';
  const isTestDatabase = /test/i.test(database);

  if (!ALLOW_DB_WRITES && !isTestDatabase) {
    throw new Error(
      `Refusing to run booking integration tests against database "${database}".\n` +
        'These tests INSERT and DELETE rows. Point DB_NAME at a dedicated test ' +
        'database, or set BOOKING_TEST_ALLOW_DB_WRITES=true to explicitly allow writes.'
    );
  }
}

async function postBooking(payload) {
  const response = await fetch(`${BASE_URL}/api/bookings`, {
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

  return { status: response.status, body };
}

async function getProperty(id) {
  const response = await fetch(`${BASE_URL}/api/properties/${id}`);

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  return { status: response.status, body };
}

async function createProperty(type, overrides = {}) {
  const values = {
    title: `${RUN_MARKER} ${type}`,
    location: 'Test location',
    full_address: 'Test address',
    type,
    price: 1000,
    available: 1,
    description: 'Temporary property created by the booking tests',
    bedrooms: 1,
    bathrooms: 1,
    furnished: 'Unfurnished',
    bathroom_type: 'Private',
    advance_amount: 500,
    ...overrides,
  };

  const [result] = await db.execute(
    `INSERT INTO properties
       (title, location, full_address, type, price, available, description,
        bedrooms, bathrooms, furnished, bathroom_type, advance_amount)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      values.title,
      values.location,
      values.full_address,
      values.type,
      values.price,
      values.available,
      values.description,
      values.bedrooms,
      values.bathrooms,
      values.furnished,
      values.bathroom_type,
      values.advance_amount,
    ]
  );

  createdPropertyIds.push(result.insertId);
  return result.insertId;
}

function trackBooking(result) {
  if (result.body?.success && result.body?.data?.id) {
    createdBookingIds.push(result.body.data.id);
  }
  return result;
}

/**
 * Deletes every row this run could have created. The title lookup is the
 * backstop for a test that inserted a property and then failed before its id
 * reached `createdPropertyIds`.
 */
async function cleanupTestData() {
  if (!db) return;

  const cleanupErrors = [];

  try {
    const [rows] = await db.query('SELECT id FROM properties WHERE title LIKE ?', [
      `${RUN_MARKER}%`,
    ]);
    const propertyIds = [
      ...new Set([...createdPropertyIds, ...rows.map((row) => row.id)]),
    ];

    if (propertyIds.length > 0) {
      await db
        .query('DELETE FROM bookings WHERE property_id IN (?)', [propertyIds])
        .catch((error) => cleanupErrors.push(`bookings by property: ${error.message}`));

      await db
        .query('DELETE FROM properties WHERE id IN (?)', [propertyIds])
        .catch((error) => cleanupErrors.push(`properties: ${error.message}`));
    }
  } catch (error) {
    cleanupErrors.push(`property lookup: ${error.message}`);
  }

  if (createdBookingIds.length > 0) {
    await db
      .query('DELETE FROM bookings WHERE id IN (?)', [createdBookingIds])
      .catch((error) => cleanupErrors.push(`bookings by id: ${error.message}`));
  }

  if (cleanupErrors.length > 0) {
    console.error(`Booking test cleanup was incomplete:\n- ${cleanupErrors.join('\n- ')}`);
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

  console.log(`Booking tests target database "${process.env.DB_NAME}" on ${process.env.DB_HOST}`);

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
      throw new Error(`Booking test server exited early.\n${serverLog}`);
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
    throw new Error(`Booking test server did not start.\n${serverLog}`);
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

test('Room booking without move_out_date is accepted and stored as NULL', async () => {
  const propertyId = await createProperty('Room');
  const result = trackBooking(await postBooking({
    property_id: propertyId,
    move_in_date: '2031-01-10',
  }));

  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.equal(result.body.data.move_out_date, null);
  assert.equal(result.body.data.status, 'Pending');
  assert.equal(result.body.data.user_id, null);
  assert.equal(result.body.data.monthly_rent, '1000.00');
  assert.equal(result.body.data.advance_amount, '500.00');

  const [[property]] = await db.query('SELECT available FROM properties WHERE id = ?', [propertyId]);
  assert.equal(Number(property.available), 1, 'booking must not mark the property unavailable');
});

test('Room booking with move_out_date is still accepted', async () => {
  const propertyId = await createProperty('Room');
  const result = trackBooking(await postBooking({
    property_id: propertyId,
    move_in_date: '2031-01-10',
    move_out_date: '2031-02-10',
  }));

  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.equal(result.body.data.move_out_date, '2031-02-10');
});

test('move_in_date remains required', async () => {
  const propertyId = await createProperty('Room');
  const result = await postBooking({ property_id: propertyId });

  assert.equal(result.status, 400);
  assert.match(result.body.error, /move_in_date is required/);
});

test('move_out_date must be after move_in_date when provided', async () => {
  const propertyId = await createProperty('Room');
  const result = await postBooking({
    property_id: propertyId,
    move_in_date: '2031-02-10',
    move_out_date: '2031-02-10',
  });

  assert.equal(result.status, 400);
  assert.match(result.body.error, /move_out_date must be after move_in_date/);
});

test('an open-ended Room booking blocks overlapping Pending bookings', async () => {
  const propertyId = await createProperty('Room');

  const first = trackBooking(await postBooking({
    property_id: propertyId,
    move_in_date: '2031-03-01',
  }));
  assert.equal(first.status, 201, JSON.stringify(first.body));

  const overlap = await postBooking({
    property_id: propertyId,
    move_in_date: '2031-04-01',
    move_out_date: '2031-05-01',
  });
  assert.equal(overlap.status, 409, JSON.stringify(overlap.body));
  assert.match(overlap.body.error, /already booked/);

  const before = trackBooking(await postBooking({
    property_id: propertyId,
    move_in_date: '2031-01-01',
    move_out_date: '2031-02-01',
  }));
  assert.equal(before.status, 201, JSON.stringify(before.body));
});

test('Confirmed bookings still block overlapping ranges', async () => {
  const propertyId = await createProperty('House');

  const [confirmed] = await db.execute(
    `INSERT INTO bookings
       (property_id, user_id, move_in_date, move_out_date, monthly_rent, advance_amount, status)
     VALUES (?, NULL, '2031-06-01', '2031-07-01', 1000.00, 500.00, 'Confirmed')`,
    [propertyId]
  );
  createdBookingIds.push(confirmed.insertId);

  const overlap = await postBooking({
    property_id: propertyId,
    move_in_date: '2031-06-15',
    move_out_date: '2031-06-20',
  });
  assert.equal(overlap.status, 409, JSON.stringify(overlap.body));

  // A full free day must sit between the two bookings.
  const adjacent = trackBooking(await postBooking({
    property_id: propertyId,
    move_in_date: '2031-07-02',
    move_out_date: '2031-07-10',
  }));
  assert.equal(adjacent.status, 201, JSON.stringify(adjacent.body));
});

test('property detail lists booked ranges for the calendar', async () => {
  const propertyId = await createProperty('House');

  const booking = trackBooking(await postBooking({
    property_id: propertyId,
    move_in_date: '2031-08-01',
    move_out_date: '2031-08-15',
  }));
  assert.equal(booking.status, 201, JSON.stringify(booking.body));

  const { status, body } = await getProperty(propertyId);

  assert.equal(status, 200, JSON.stringify(body));
  assert.deepEqual(body.data.booked_ranges, [
    { move_in_date: '2031-08-01', move_out_date: '2031-08-15' },
  ]);
});

test('property detail exposes an open-ended booked range as null move_out_date', async () => {
  const propertyId = await createProperty('Room');

  const booking = trackBooking(await postBooking({
    property_id: propertyId,
    move_in_date: '2031-09-01',
  }));
  assert.equal(booking.status, 201, JSON.stringify(booking.body));

  const { status, body } = await getProperty(propertyId);

  assert.equal(status, 200, JSON.stringify(body));
  assert.deepEqual(body.data.booked_ranges, [
    { move_in_date: '2031-09-01', move_out_date: null },
  ]);
});
