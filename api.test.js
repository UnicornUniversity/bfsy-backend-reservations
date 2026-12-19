import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from './server.js';

async function app(t, options = {}) {
  const server = createServer(options);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  async function call(path, { method = 'GET', token, body, headers = {} } = {}) {
    const response = await fetch(base + path, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body !== undefined ? JSON.stringify(body) : undefined });
    return { status: response.status, body: response.status === 204 ? null : await response.json(), headers: response.headers };
  }
  const login = async username => (await call('/auth/login', { method: 'POST', body: { username, password: 'demo-pass' } })).body.token;
  return { call, login, base };
}

test('health, OpenAPI, local CORS, login, revocation and expiration', async t => {
  let current = Date.now();
  const { call, login } = await app(t, { now: () => current });
  assert.equal((await call('/health')).body.ok, true);
  assert.ok((await call('/openapi.json')).body.paths['/bookings/{id}'].patch);
  assert.equal((await call('/slots')).status, 401);
  const cors = await call('/slots', { method: 'OPTIONS', headers: { Origin: 'http://localhost:5173' } });
  assert.equal(cors.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.equal((await call('/health', { headers: { Origin: 'https://example.com' } })).headers.get('access-control-allow-origin'), null);
  assert.equal((await call('/auth/login', { method: 'POST', body: { username: 'alice', password: 'wrong' } })).body.errorCode, 'INVALID_CREDENTIALS');
  const token = await login('alice');
  assert.equal((await call('/auth/me', { token })).body.id, 'alice');
  assert.equal((await call('/auth/logout', { method: 'POST', token })).status, 204);
  assert.equal((await call('/auth/me', { token })).status, 401);
  const fresh = await login('bob');
  current += 15 * 60 * 1000;
  assert.equal((await call('/auth/me', { token: fresh })).status, 401);
});

test('booking lifecycle, note validation, ownership, viewer role and slot privacy', async t => {
  const { call, login } = await app(t);
  const alice = await login('alice'), bob = await login('bob'), viewer = await login('viewer');
  const slots = (await call('/slots', { token: alice })).body;
  assert.ok(slots.length >= 8);
  assert.ok(new Set(slots.map(slot => slot.startsAt.slice(0, 10))).size > 1);
  assert.ok(slots.some(slot => slot.available));
  assert.equal(slots[0].available, false);
  assert.equal('userId' in slots[0], false);
  assert.equal((await call('/bookings', { token: viewer })).body[0].id, 'b-viewer');
  assert.equal((await call('/bookings', { method: 'POST', token: viewer, body: { slotId: 's4' } })).status, 403);
  assert.equal((await call('/bookings', { method: 'POST', token: alice, body: { slotId: 's4', userId: 'bob' } })).status, 400);
  const created = await call('/bookings', { method: 'POST', token: alice, body: { slotId: 's4', note: 'Příprava' } });
  assert.equal(created.status, 201);
  const path = `/bookings/${created.body.id}`;
  assert.equal((await call(path, { token: bob })).status, 404);
  assert.equal((await call(path, { token: alice })).body.note, 'Příprava');
  assert.equal((await call('/bookings', { method: 'POST', token: bob, body: { slotId: 's4' } })).body.errorCode, 'SLOT_UNAVAILABLE');
  assert.equal((await call(path, { method: 'PATCH', token: alice, body: {} })).status, 400);
  assert.equal((await call(path, { method: 'PATCH', token: alice, body: { note: 'x'.repeat(1001) } })).status, 400);
  assert.equal((await call(path, { method: 'PATCH', token: alice, body: { note: 'Updated' } })).body.note, 'Updated');
  assert.equal((await call(path, { method: 'DELETE', token: bob })).status, 404);
  assert.equal((await call(path, { method: 'DELETE', token: alice })).status, 204);
  assert.equal((await call(path, { token: alice })).status, 404);
  assert.equal((await call('/slots/s4', { token: alice })).body.available, true);
  assert.equal((await call('/bookings', { method: 'POST', token: bob, body: { slotId: 's4' } })).status, 201);
  assert.equal((await call('/bookings', { method: 'POST', token: alice, body: { slotId: 's5', note: null } })).status, 400);
});

test('concurrent reservation, past slots and invalid media type', async t => {
  let current = Date.now();
  const { call, login } = await app(t, { now: () => current });
  const token = await login('alice');
  const attempts = await Promise.all(Array.from({ length: 2 }, () => call('/bookings', { method: 'POST', token, body: { slotId: 's4' } })));
  assert.deepEqual(attempts.map(x => x.status).sort(), [201, 409]);
  assert.equal((await call('/bookings', { method: 'POST', token, body: { slotId: 's5' }, headers: { 'Content-Type': 'text/plain' } })).status, 415);
  current += 3 * 24 * 60 * 60 * 1000;
  const fresh = await login('alice');
  assert.equal((await call('/bookings', { method: 'POST', token: fresh, body: { slotId: 's5' } })).body.errorCode, 'SLOT_IN_PAST');
});

test('file persistence retains bookings and releases sessions after restart', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'bfsy-bookings-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const storagePath = join(dir, 'state.json');
  const first = await app(t, { storagePath });
  const token = await first.login('alice');
  const created = await first.call('/bookings', { method: 'POST', token, body: { slotId: 's6' } });
  const second = await app(t, { storagePath });
  assert.equal((await second.call('/bookings', { token })).status, 401);
  const fresh = await second.login('alice');
  assert.equal((await second.call(`/bookings/${created.body.id}`, { token: fresh })).body.slotId, 's6');
});


test('Swagger UI and its assets are public; protected routes authenticate before parsing', async t => {
  const { call, login, base } = await app(t);
  const page = await fetch(base + '/api-docs/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(await page.text(), /swagger-ui/);
  const asset = await fetch(base + '/api-docs/swagger-ui-bundle.js');
  assert.equal(asset.status, 200);
  const init = await fetch(base + '/api-docs/swagger-ui-init.js');
  const source = await init.text();
  assert.equal(init.status, 200);
  assert.match(source, /BFSY Consultation Booking API/);
  assert.match(source, /\/bookings/);
  assert.match(source, /validatorUrl/);
  assert.equal((await call('/bookings', { method: 'POST', body: { unexpected: true } })).status, 401);
  const viewer = await login('viewer');
  assert.equal((await call('/bookings', { method: 'POST', token: viewer, body: 'invalid', headers: { 'Content-Type': 'text/plain' } })).status, 403);
  const editor = await login('alice');
  assert.equal((await call('/slots?extra=1', { token: editor })).status, 400);
  assert.equal((await call('/bookings', { method: 'POST', token: editor, body: { slotId: 's7', note: 'x'.repeat(9000) } })).body.errorCode, 'PAYLOAD_TOO_LARGE');
});

test('booking ABL enforces role and ownership without HTTP; DAO write failures preserve state', async () => {
  const { DataStore } = await import('./src/dao/data-store.js');
  const { BookingDao } = await import('./src/dao/booking-dao.js');
  const { SlotDao } = await import('./src/dao/slot-dao.js');
  const { BookingAccess } = await import('./src/abl/shared/booking-access.js');
  const { CreateBookingAbl } = await import('./src/abl/bookings/create-booking-abl.js');
  const { UpdateBookingAbl } = await import('./src/abl/bookings/update-booking-abl.js');
  const { GetBookingAbl } = await import('./src/abl/bookings/get-booking-abl.js');
  const { ApplicationError } = await import('./src/shared/application-error.js');
  const auth = { authenticate(token) {
    if (!['alice', 'bob', 'viewer'].includes(token)) throw new ApplicationError('UNAUTHENTICATED');
    return { id: token, role: token === 'viewer' ? 'viewer' : 'editor' };
  } };
  const store = new DataStore();
  const bookings = new BookingDao(store), slots = new SlotDao(store);
  const access = new BookingAccess(auth, bookings);
  const deps = { auth, bookings, slots, access };
  const create = new CreateBookingAbl(deps), get = new GetBookingAbl(deps), update = new UpdateBookingAbl(deps);
  assert.throws(() => create.createBooking({ token: 'viewer', body: { slotId: 's7' } }), error => error.code === 'FORBIDDEN');
  assert.throws(() => get.getBooking({ token: 'bob', id: 'b-alice' }), error => error.code === 'NOT_FOUND');
  assert.throws(() => update.updateBooking({ token: 'alice', id: 'b-alice', body: { note: null } }), error => error.code === 'INVALID_INPUT');
  store.storagePath = new URL('./api.test.js/state.json', import.meta.url).pathname; // A file cannot serve as a parent directory.
  assert.throws(() => create.createBooking({ token: 'alice', body: { slotId: 's7' } }));
  assert.equal(bookings.hasSlot('s7'), false);
});
