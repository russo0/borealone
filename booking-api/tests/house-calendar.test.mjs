import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../src/index.js';
import { nightsFromIcal, syncBookingCalendar } from '../src/house-calendar.js';
import { houseCommand } from '../scripts/house-command.mjs';
import { calendarDatabase } from './calendar-db.mjs';
import { addDays, propertyToday } from '../../book/shared/stay-dates.mjs';

const today = propertyToday();
const compact = date => date.replaceAll('-', '');
const ical = (...stays) => [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Booking.com//EN',
  ...stays.flatMap(([start, end], index) => [
    'BEGIN:VEVENT', `UID:${index}@booking.com`, `DTSTART;VALUE=DATE:${compact(start)}`, `DTEND;VALUE=DATE:${compact(end)}`,
    'SUMMARY:CLOSED - Not available', 'END:VEVENT'
  ]),
  'END:VCALENDAR'
].join('\r\n');

const stay = {
  service: 'stay', checkIn: addDays(today, 20), checkOut: addDays(today, 23), guests: '2', pets: '0',
  name: 'Test Guest', email: 'guest@example.com', phone: '+46000000000', language: 'English', locale: 'en',
  terms: true, turnstileToken: 'token'
};
const post = body => new Request('https://borealone.com/api/booking-request', {
  method: 'POST', headers: { Origin: 'https://borealone.com', 'Content-Type': 'application/json' }, body: JSON.stringify(body)
});

test('Booking.com iCal becomes the occupied nights, departure day excluded', () => {
  const nights = nightsFromIcal(ical([addDays(today, 5), addDays(today, 8)], [addDays(today, -30), addDays(today, -27)]), today);
  assert.deepEqual(nights, [addDays(today, 5), addDays(today, 6), addDays(today, 7)]);
  assert.deepEqual(nightsFromIcal('BEGIN:VCALENDAR\r\nEND:VCALENDAR', today), []);
  assert.equal(nightsFromIcal('<html>Login</html>', today), null);
  const folded = ical([addDays(today, 2), addDays(today, 3)]).replace('DTSTART;VALUE=DATE:', 'DTSTART;VALUE=\r\n DATE:');
  assert.deepEqual(nightsFromIcal(folded, today), [addDays(today, 2)]);
});

test('sync replaces Booking.com nights, keeps manual blocks, and never empties on a bad download', async context => {
  const db = calendarDatabase();
  context.after(() => db.sql.close());
  db.sql.exec(houseCommand(['bloquear', addDays(today, 40), addDays(today, 42)]).sql);
  const env = { TOUR_CALENDAR_DB: db, BOOKING_ICAL_URL: 'https://admin.booking.com/ical/test.ics' };
  const reply = text => async () => new Response(text, { status: 200 });
  assert.deepEqual(await syncBookingCalendar(env, reply(ical([addDays(today, 5), addDays(today, 7)]))), { ok: true, nights: 2 });
  assert.deepEqual(await syncBookingCalendar(env, reply(ical([addDays(today, 10), addDays(today, 11)]))), { ok: true, nights: 1 });
  assert.equal((await syncBookingCalendar(env, reply('<html>error</html>'))).ok, false);
  assert.equal((await syncBookingCalendar(env, async () => new Response('', { status: 500 }))).ok, false);
  const rows = db.sql.prepare('SELECT night, source FROM house_blocks ORDER BY night').all().map(row => `${row.night}:${row.source}`);
  assert.deepEqual(rows, [`${addDays(today, 10)}:booking`, `${addDays(today, 40)}:manual`, `${addDays(today, 41)}:manual`]);
});

test('availability, overlapping requests and the export link for Booking.com', async context => {
  const db = calendarDatabase();
  context.after(() => db.sql.close());
  db.sql.exec(houseCommand(['bloquear', addDays(today, 21)]).sql);
  db.sql.prepare("INSERT INTO house_blocks (night, source) VALUES (?, 'booking')").run(addDays(today, 30));
  const env = { TOUR_CALENDAR_DB: db };

  const availability = await worker.fetch(new Request('https://borealone.com/api/house-availability'), env);
  assert.equal(availability.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual((await availability.json()).blockedNights, [addDays(today, 21), addDays(today, 30)]);

  const blocked = await worker.fetch(post(stay), env);
  assert.equal(blocked.status, 409);
  assert.equal((await blocked.json()).code, 'DATE_UNAVAILABLE');

  // Leaving on the morning of a booked night is fine.
  const before = await worker.fetch(post({ ...stay, checkIn: addDays(today, 18), checkOut: addDays(today, 21) }), env);
  assert.notEqual(before.status, 409);

  const ics = await (await worker.fetch(new Request('https://borealone.com/api/house-calendar.ics'), env)).text();
  assert.match(ics, new RegExp(`DTSTART;VALUE=DATE:${compact(addDays(today, 21))}`));
  assert.match(ics, new RegExp(`DTEND;VALUE=DATE:${compact(addDays(today, 22))}`));
  assert.doesNotMatch(ics, new RegExp(compact(addDays(today, 30))));
});

test('house CLI validates dates and rejects injection', () => {
  for (const args of [[], ['bloquear'], ['bloquear', '31.02.2027'], ['bloquear', '20.01.2027', '19.01.2027'], ['bloquear', "2027-01-20'); DROP TABLE house_blocks; --"], ['listar', 'x']]) {
    assert.throws(() => houseCommand(args));
  }
  const command = houseCommand(['bloquear', '20.01.2027', '23.01.2027']);
  assert.deepEqual(command.nights, ['2027-01-20', '2027-01-21', '2027-01-22']);
});
