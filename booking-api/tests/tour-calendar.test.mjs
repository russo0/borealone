import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../src/index.js';
import { tourCommand } from '../scripts/tour-command.mjs';
import { calendarDatabase } from './calendar-db.mjs';
import { addDays, propertyToday } from '../../book/shared/stay-dates.mjs';

const blockedDate = addDays(propertyToday(), 50);
const payload = {
  experience: 'Private Aurora Chase, up to 3 hours', date: blockedDate, guests: '2',
  location: 'Överkalix', stay: 'Test stay', name: 'Test Guest', email: 'guest@example.com',
  phone: '+46000000000', language: 'English'
};
const post = body => new Request('https://borealone.com/api/booking-request', {
  method: 'POST', headers: { Origin: 'https://borealone.com', 'Content-Type': 'application/json' }, body: JSON.stringify(body)
});
const availability = () => new Request('https://borealone.com/api/tour-availability');

test('CLI rejects invalid dates and injection before accessing Cloudflare', () => {
  for (const args of [[], ['bloquear', '31.02.2026'], ['bloquear', "2026-12-27'); DELETE FROM tour_blocks; --"], ['liberar', 'tomorrow'], ['listar', 'extra'], ['bloquear', '2026-12-27', '2026-12-28']]) {
    assert.throws(() => tourCommand(args));
  }
  assert.equal(tourCommand(['bloquear', '27.12.2026']).date, '2026-12-27');
  assert.equal(tourCommand(['bloquear', '27/12/2026']).date, '2026-12-27');
});

test('CLI blocks idempotently and unblocks only the requested date', context => {
  const db = calendarDatabase(['2026-12-28']);
  context.after(() => db.sql.close());
  db.sql.exec(tourCommand(['bloquear', '27.12.2026']).sql);
  db.sql.exec(tourCommand(['bloquear', '2026-12-27']).sql);
  assert.deepEqual(db.sql.prepare(tourCommand(['listar']).sql).all().map(row => row.date), ['2026-12-27', '2026-12-28']);
  db.sql.exec(tourCommand(['liberar', '27.12.2026']).sql);
  assert.deepEqual(db.sql.prepare(tourCommand(['listar']).sql).all().map(row => row.date), ['2026-12-28']);
});

test('public availability exposes dates only and is not cached', async context => {
  const db = calendarDatabase([blockedDate, '2020-01-01']);
  context.after(() => db.sql.close());
  const response = await worker.fetch(availability(), { TOUR_CALENDAR_DB: db });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await response.json(), { ok: true, blockedDates: [blockedDate] });
});

test('blocked dates reject all tour lengths and locations before verification or emails', async context => {
  const db = calendarDatabase([blockedDate]);
  context.after(() => db.sql.close());
  context.mock.method(globalThis, 'fetch', () => assert.fail('No verification or email may be sent'));
  for (const location of ['Överkalix', 'Kiruna or another area', 'Kiruna, selected partner date']) {
    for (const experience of ['Private Aurora Chase, up to 3 hours', 'Private Aurora Chase, up to 6 hours']) {
      const response = await worker.fetch(post({ ...payload, location, experience }), { TOUR_CALENDAR_DB: db });
      assert.equal(response.status, 409);
      assert.equal((await response.json()).code, 'DATE_UNAVAILABLE');
    }
  }
  const nextDay = await worker.fetch(post({ ...payload, date: addDays(blockedDate, 1) }), { TOUR_CALENDAR_DB: db });
  assert.equal((await nextDay.json()).error, 'Verification failed');
});

test('a calendar outage stops tour requests, while house requests continue independently', async context => {
  const env = { TOUR_CALENDAR_DB: { withSession() { throw new Error('Offline'); } } };
  assert.equal((await worker.fetch(availability(), env)).status, 503);
  const tourResponse = await worker.fetch(post(payload), env);
  assert.equal(tourResponse.status, 503);
  assert.equal((await tourResponse.json()).code, 'AVAILABILITY_UNAVAILABLE');
  let emails = 0;
  context.mock.method(globalThis, 'fetch', async url => {
    if (url.includes('siteverify')) return Response.json({ success: true });
    emails += 1;
    return Response.json({ id: 'test-only' });
  });
  const stayResponse = await worker.fetch(post({
    ...payload, service: 'stay', checkIn: blockedDate, checkOut: addDays(blockedDate, 2),
    pets: '0', locale: 'en', terms: true, turnstileToken: 'test-only'
  }), { ...env, TURNSTILE_SECRET: 'test-only', RESEND_API_KEY: 'test-only' });
  assert.equal(stayResponse.status, 200);
  assert.equal(emails, 2);
});

test('the public availability endpoint has no write operation', async context => {
  const db = calendarDatabase([blockedDate]);
  context.after(() => db.sql.close());
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    const response = await worker.fetch(new Request(availability(), { method }), { TOUR_CALENDAR_DB: db });
    assert.equal(response.status, 405);
  }
  assert.equal(db.sql.prepare('SELECT count(*) AS count FROM tour_blocks').get().count, 1);
  const foreign = new Request(availability(), { headers: { Origin: 'https://example.com' } });
  assert.equal((await worker.fetch(foreign, { TOUR_CALENDAR_DB: db })).status, 403);
});
