// Integration tests for the property creation route's advance_amount field.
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
//   PowerShell:  $env:PROPERTY_TEST_ALLOW_DB_WRITES = "true"; npm test
//   bash:        PROPERTY_TEST_ALLOW_DB_WRITES=true npm test
//
// Every row created by a run is tagged with a unique title marker and deleted
// in the `after` hook, even if an individual test fails.

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const BACKEND_DIR = path.join(__dirname, '..');
const PORT = Number(process.env.PROPERTY_TEST_PORT) || 5099;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const RUN_MARKER = `Property test ${Date.now()}-${Math.random().toString(16).slice(2)}`;
const ALLOW_DB_WRITES = process.env.PROPERTY_TEST_ALLOW_DB_WRITES === 'true';

let server;
let serverLog = '';
let db;
const createdPropertyIds = [];

function assertSafeDatabase() {
  const database = process.env.DB_NAME || '';
  const isTestDatabase = /test/i.test(database);

  if (!ALLOW_DB_WRITES && !isTestDatabase) {
    throw new Error(
      `Refusing to run property integration tests against database "${database}".\n` +
        'These tests INSERT and DELETE rows. Point DB_NAME at a dedicated test ' +
        'database, or set PROPERTY_TEST_ALLOW_DB_WRITES=true to explicitly allow writes.'
    );
  }
}

function propertyPayload(suffix, overrides = {}) {
  return {
    title: `${RUN_MARKER} ${suffix}`,
    location: 'Test location',
    full_address: 'Test address',
    type: 'Apartment',
    price: 15000,
    bedrooms: 2,
    bathrooms: 1,
    bathroom_type: 'Private',
    furnished: 'Unfurnished',
    description: 'Temporary property created by the property tests',
    ...overrides,
  };
}

async function postProperty(payload) {
  const response = await fetch(`${BASE_URL}/api/properties`, {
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

async function createProperty(payload) {
  const result = await postProperty(payload);

  if (result.body?.success && result.body?.data?.id) {
    createdPropertyIds.push(result.body.data.id);
  }

  return result;
}

async function findPropertyByTitle(title) {
  const [[row]] = await db.query(
    'SELECT id, advance_amount FROM properties WHERE title = ? LIMIT 1',
    [title]
  );
  return row;
}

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
        .query('DELETE FROM property_amenities WHERE property_id IN (?)', [propertyIds])
        .catch((error) => cleanupErrors.push(`property_amenities: ${error.message}`));

      await db
        .query('DELETE FROM properties WHERE id IN (?)', [propertyIds])
        .catch((error) => cleanupErrors.push(`properties: ${error.message}`));
    }
  } catch (error) {
    cleanupErrors.push(`property lookup: ${error.message}`);
  }

  if (cleanupErrors.length > 0) {
    console.error(`Property test cleanup was incomplete:\n- ${cleanupErrors.join('\n- ')}`);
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

  console.log(`Property tests target database "${process.env.DB_NAME}" on ${process.env.DB_HOST}`);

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
      throw new Error(`Property test server exited early.\n${serverLog}`);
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
    throw new Error(`Property test server did not start.\n${serverLog}`);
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

test('property creation stores the supplied advance amount', async () => {
  const payload = propertyPayload('with advance', { advance_amount: 30000 });
  const result = await createProperty(payload);

  assert.equal(result.status, 201, JSON.stringify(result.body));

  const property = await findPropertyByTitle(payload.title);
  assert.ok(property, 'property should have been inserted');
  assert.equal(Number(property.advance_amount), 30000);
});

test('advance amount is optional and defaults to zero when omitted', async () => {
  const payload = propertyPayload('without advance');
  const result = await createProperty(payload);

  assert.equal(result.status, 201, JSON.stringify(result.body));

  const property = await findPropertyByTitle(payload.title);
  assert.ok(property, 'property should have been inserted');
  assert.equal(Number(property.advance_amount), 0);
});

test('a blank advance amount is treated as no deposit', async () => {
  const payload = propertyPayload('blank advance', { advance_amount: '' });
  const result = await createProperty(payload);

  assert.equal(result.status, 201, JSON.stringify(result.body));

  const property = await findPropertyByTitle(payload.title);
  assert.ok(property, 'property should have been inserted');
  assert.equal(Number(property.advance_amount), 0);
});

test('a negative advance amount is rejected', async () => {
  const payload = propertyPayload('negative advance', { advance_amount: -1 });
  const result = await postProperty(payload);

  assert.equal(result.status, 400, JSON.stringify(result.body));
  assert.match(result.body.error, /advance_amount must be a non-negative number/);

  const property = await findPropertyByTitle(payload.title);
  assert.equal(property, undefined, 'invalid property must not be inserted');
});

test('a non-numeric advance amount is rejected', async () => {
  const payload = propertyPayload('non-numeric advance', { advance_amount: 'abc' });
  const result = await postProperty(payload);

  assert.equal(result.status, 400, JSON.stringify(result.body));
  assert.match(result.body.error, /advance_amount must be a non-negative number/);
});
