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
let testUserId;
const createdPropertyIds = [];
const createdBookingIds = [];
const createdUserIds = [];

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

async function createUser() {
  const unique = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const email = `booking.test.${unique}@example.com`;
  const phone = String(Math.floor(1000000000 + Math.random() * 9000000000));
  const [result] = await db.execute(
    `INSERT INTO users (first_name, last_name, dob, email, phone)
     VALUES ('Booking', 'Tester', '1990-01-01', ?, ?)`,
    [email, phone]
  );
  createdUserIds.push(result.insertId);
  return result.insertId;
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

async function getMyBookings(userId) {
  const url = userId === undefined
    ? `${BASE_URL}/api/bookings/my-bookings`
    : `${BASE_URL}/api/bookings/my-bookings?user_id=${encodeURIComponent(userId)}`;
  const response = await fetch(url);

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

  if (createdUserIds.length > 0) {
    await db
      .query('DELETE FROM bookings WHERE user_id IN (?)', [createdUserIds])
      .catch((error) => cleanupErrors.push(`bookings by user: ${error.message}`));

    await db
      .query('DELETE FROM users WHERE id IN (?)', [createdUserIds])
      .catch((error) => cleanupErrors.push(`users: ${error.message}`));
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

  testUserId = await createUser();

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
    user_id: testUserId,
    move_in_date: '2031-01-10',
  }));

  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.equal(result.body.data.move_out_date, null);
  assert.equal(result.body.data.status, 'Pending');
  assert.equal(result.body.data.user_id, testUserId);
  assert.equal(result.body.data.monthly_rent, '1000.00');
  assert.equal(result.body.data.advance_amount, '500.00');

  const [[property]] = await db.query('SELECT available FROM properties WHERE id = ?', [propertyId]);
  assert.equal(Number(property.available), 1, 'booking must not mark the property unavailable');
});

test('Room booking with move_out_date is still accepted', async () => {
  const propertyId = await createProperty('Room');
  const result = trackBooking(await postBooking({
    property_id: propertyId,
    user_id: testUserId,
    move_in_date: '2031-01-10',
    move_out_date: '2031-02-10',
  }));

  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.equal(result.body.data.move_out_date, '2031-02-10');
});

test('move_in_date remains required', async () => {
  const propertyId = await createProperty('Room');
  const result = await postBooking({ property_id: propertyId, user_id: testUserId });

  assert.equal(result.status, 400);
  assert.match(result.body.error, /move_in_date is required/);
});

test('move_out_date must be after move_in_date when provided', async () => {
  const propertyId = await createProperty('Room');
  const result = await postBooking({
    property_id: propertyId,
    user_id: testUserId,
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
    user_id: testUserId,
    move_in_date: '2031-03-01',
  }));
  assert.equal(first.status, 201, JSON.stringify(first.body));

  const overlap = await postBooking({
    property_id: propertyId,
    user_id: testUserId,
    move_in_date: '2031-04-01',
    move_out_date: '2031-05-01',
  });
  assert.equal(overlap.status, 409, JSON.stringify(overlap.body));
  assert.match(overlap.body.error, /already booked/);

  const before = trackBooking(await postBooking({
    property_id: propertyId,
    user_id: testUserId,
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
     VALUES (?, ?, '2031-06-01', '2031-07-01', 1000.00, 500.00, 'Confirmed')`,
    [propertyId, testUserId]
  );
  createdBookingIds.push(confirmed.insertId);

  const overlap = await postBooking({
    property_id: propertyId,
    user_id: testUserId,
    move_in_date: '2031-06-15',
    move_out_date: '2031-06-20',
  });
  assert.equal(overlap.status, 409, JSON.stringify(overlap.body));

  // A full free day must sit between the two bookings.
  const adjacent = trackBooking(await postBooking({
    property_id: propertyId,
    user_id: testUserId,
    move_in_date: '2031-07-02',
    move_out_date: '2031-07-10',
  }));
  assert.equal(adjacent.status, 201, JSON.stringify(adjacent.body));
});

test('property detail lists booked ranges for the calendar', async () => {
  const propertyId = await createProperty('House');

  const booking = trackBooking(await postBooking({
    property_id: propertyId,
    user_id: testUserId,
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
    user_id: testUserId,
    move_in_date: '2031-09-01',
  }));
  assert.equal(booking.status, 201, JSON.stringify(booking.body));

  const { status, body } = await getProperty(propertyId);

  assert.equal(status, 200, JSON.stringify(body));
  assert.deepEqual(body.data.booked_ranges, [
    { move_in_date: '2031-09-01', move_out_date: null },
  ]);
});

test('valid user can create a booking', async () => {
  const propertyId = await createProperty('Apartment');
  const result = trackBooking(await postBooking({
    property_id: propertyId,
    user_id: testUserId,
    move_in_date: '2032-01-10',
    move_out_date: '2032-02-10',
  }));

  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.equal(result.body.success, true);
  assert.equal(result.body.data.property_id, propertyId);
  assert.equal(result.body.data.status, 'Pending');
});

test('booking is associated with the correct user', async () => {
  const propertyId = await createProperty('Apartment');
  const bookingUserId = await createUser();

  const result = trackBooking(await postBooking({
    property_id: propertyId,
    user_id: bookingUserId,
    move_in_date: '2032-03-01',
    move_out_date: '2032-04-01',
  }));

  assert.equal(result.status, 201, JSON.stringify(result.body));
  assert.equal(result.body.data.user_id, bookingUserId);

  const [[row]] = await db.query('SELECT user_id FROM bookings WHERE id = ?', [result.body.data.id]);
  assert.equal(Number(row.user_id), bookingUserId);
});

test('missing user ID is rejected', async () => {
  const propertyId = await createProperty('Apartment');
  const result = await postBooking({
    property_id: propertyId,
    move_in_date: '2032-05-01',
    move_out_date: '2032-06-01',
  });

  assert.equal(result.status, 400, JSON.stringify(result.body));
  assert.match(result.body.error, /user_id is required/);
});

test('invalid user ID is rejected', async () => {
  const propertyId = await createProperty('Apartment');
  const result = await postBooking({
    property_id: propertyId,
    user_id: 999999999,
    move_in_date: '2032-05-01',
    move_out_date: '2032-06-01',
  });

  assert.equal(result.status, 400, JSON.stringify(result.body));
  assert.match(result.body.error, /invalid user id/i);
});

test('existing date validation still works', async () => {
  const propertyId = await createProperty('Apartment');
  const past = await postBooking({
    property_id: propertyId,
    user_id: testUserId,
    move_in_date: '2000-01-01',
  });

  assert.equal(past.status, 400, JSON.stringify(past.body));
  assert.match(past.body.error, /move-in date cannot be in the past/i);

  const badRange = await postBooking({
    property_id: propertyId,
    user_id: testUserId,
    move_in_date: '2032-07-10',
    move_out_date: '2032-07-10',
  });

  assert.equal(badRange.status, 400, JSON.stringify(badRange.body));
  assert.match(badRange.body.error, /move_out_date must be after move_in_date/);
});

test('overlapping booking protection still works', async () => {
  const propertyId = await createProperty('Apartment');

  const first = trackBooking(await postBooking({
    property_id: propertyId,
    user_id: testUserId,
    move_in_date: '2032-08-01',
    move_out_date: '2032-08-10',
  }));
  assert.equal(first.status, 201, JSON.stringify(first.body));

  const overlap = await postBooking({
    property_id: propertyId,
    user_id: testUserId,
    move_in_date: '2032-08-05',
    move_out_date: '2032-08-12',
  });

  assert.equal(overlap.status, 409, JSON.stringify(overlap.body));
  assert.match(overlap.body.error, /already booked/);
});

test('my-bookings returns only bookings belonging to the requested user', async () => {
  const propertyA = await createProperty('Apartment', { title: `${RUN_MARKER} MyBookings A` });
  const propertyB = await createProperty('House', { title: `${RUN_MARKER} MyBookings B` });
  const userA = await createUser();
  const userB = await createUser();

  const bookingA = trackBooking(await postBooking({
    property_id: propertyA,
    user_id: userA,
    move_in_date: '2033-01-01',
    move_out_date: '2033-02-01',
  }));
  assert.equal(bookingA.status, 201, JSON.stringify(bookingA.body));

  const bookingB = trackBooking(await postBooking({
    property_id: propertyB,
    user_id: userB,
    move_in_date: '2033-01-01',
    move_out_date: '2033-02-01',
  }));
  assert.equal(bookingB.status, 201, JSON.stringify(bookingB.body));

  const result = await getMyBookings(userA);

  assert.equal(result.status, 200, JSON.stringify(result.body));
  assert.equal(result.body.success, true);
  assert.ok(Array.isArray(result.body.data));

  const ids = result.body.data.map((booking) => booking.id);
  assert.ok(ids.includes(bookingA.body.data.id));
  assert.ok(!ids.includes(bookingB.body.data.id));
  assert.ok(result.body.data.every((booking) => booking.property && booking.property.id));

  const ownBooking = result.body.data.find((booking) => booking.id === bookingA.body.data.id);
  assert.equal(ownBooking.property.id, propertyA);
  assert.equal(ownBooking.property.title, `${RUN_MARKER} MyBookings A`);
  assert.equal(ownBooking.property.location, 'Test location');
  assert.equal(ownBooking.property.type, 'Apartment');
  assert.equal(ownBooking.property.monthly_rent, '1000.00');
  assert.equal(ownBooking.monthly_rent, '1000.00');
  assert.equal(ownBooking.advance_amount, '500.00');
  assert.equal(ownBooking.status, 'Pending');
  assert.equal(ownBooking.move_in_date, '2033-01-01');
  assert.equal(ownBooking.move_out_date, '2033-02-01');
  assert.equal(ownBooking.cancellation_reason, null);
  assert.equal(ownBooking.cancelled_by, null);
  assert.ok(ownBooking.created_at);
  assert.ok(ownBooking.updated_at);
  assert.equal(Object.prototype.hasOwnProperty.call(ownBooking.property, 'image'), true);
});

test('my-bookings excludes bookings from other users', async () => {
  const propertyId = await createProperty('Room');
  const userA = await createUser();
  const userB = await createUser();

  const bookingB = trackBooking(await postBooking({
    property_id: propertyId,
    user_id: userB,
    move_in_date: '2033-03-01',
    move_out_date: '2033-03-10',
  }));
  assert.equal(bookingB.status, 201, JSON.stringify(bookingB.body));

  const result = await getMyBookings(userA);

  assert.equal(result.status, 200, JSON.stringify(result.body));
  assert.equal(result.body.success, true);
  assert.deepEqual(result.body.data, []);
});

test('my-bookings returns an empty array when the user has no bookings', async () => {
  const userId = await createUser();

  const result = await getMyBookings(userId);

  assert.equal(result.status, 200, JSON.stringify(result.body));
  assert.deepEqual(result.body, { success: true, data: [] });
});

test('my-bookings rejects an invalid user ID', async () => {
  const missing = await getMyBookings();
  assert.equal(missing.status, 400, JSON.stringify(missing.body));
  assert.equal(missing.body.success, false);
  assert.match(missing.body.error, /user_id/i);

  const invalid = await getMyBookings('abc');
  assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
  assert.equal(invalid.body.success, false);

  const negative = await getMyBookings('-1');
  assert.equal(negative.status, 400, JSON.stringify(negative.body));
  assert.equal(negative.body.success, false);
});

test('my-bookings rejects a nonexistent user', async () => {
  const result = await getMyBookings(999999999);

  assert.equal(result.status, 404, JSON.stringify(result.body));
  assert.equal(result.body.success, false);
  assert.match(result.body.error, /user not found/i);
});

test('my-bookings includes cancelled and completed bookings', async () => {
  const propertyId = await createProperty('House');
  const userId = await createUser();
  const otherUserId = await createUser();

  const [cancelled] = await db.execute(
    `INSERT INTO bookings
       (property_id, user_id, move_in_date, move_out_date, monthly_rent, advance_amount, status, cancellation_reason, cancelled_by)
     VALUES (?, ?, '2033-04-01', '2033-04-10', 1000.00, 500.00, 'Cancelled', 'Changed plans', 'User')`,
    [propertyId, userId]
  );
  createdBookingIds.push(cancelled.insertId);

  const [completed] = await db.execute(
    `INSERT INTO bookings
       (property_id, user_id, move_in_date, move_out_date, monthly_rent, advance_amount, status)
     VALUES (?, ?, '2033-05-01', '2033-05-10', 1000.00, 500.00, 'Completed')`,
    [propertyId, userId]
  );
  createdBookingIds.push(completed.insertId);

  const result = await getMyBookings(userId);

  assert.equal(result.status, 200, JSON.stringify(result.body));
  assert.equal(result.body.success, true);

  const byId = new Map(result.body.data.map((booking) => [booking.id, booking]));
  assert.ok(byId.has(cancelled.insertId));
  assert.ok(byId.has(completed.insertId));

  const cancelledBooking = byId.get(cancelled.insertId);
  assert.equal(cancelledBooking.status, 'Cancelled');
  assert.equal(cancelledBooking.cancellation_reason, 'Changed plans');
  assert.equal(cancelledBooking.cancelled_by, 'User');

  const completedBooking = byId.get(completed.insertId);
  assert.equal(completedBooking.status, 'Completed');
});
