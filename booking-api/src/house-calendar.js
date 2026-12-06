import { addDays, isStayDate, propertyToday } from '../../book/shared/stay-dates.mjs';

// The house shares the D1 database of the tour calendar (binding TOUR_CALENDAR_DB),
// in its own tables, so tours and house stays never block each other.
function database(env) {
  if (!env.TOUR_CALENDAR_DB) throw new Error('House calendar is not configured');
  return env.TOUR_CALENDAR_DB;
}

const MAX_NIGHTS = 1500;

function compactDate(value) {
  const match = /^(\d{4})(\d{2})(\d{2})/.exec(value || '');
  if (!match) return null;
  const date = `${match[1]}-${match[2]}-${match[3]}`;
  return isStayDate(date) ? date : null;
}

// Reads an iCalendar file (as exported by Booking.com) and returns every occupied night.
// Returns null when the text is not a calendar, so a broken download never empties the house calendar.
export function nightsFromIcal(text, today = propertyToday()) {
  if (typeof text !== 'string' || !/BEGIN:VCALENDAR/.test(text) || !/END:VCALENDAR/.test(text)) return null;
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const nights = new Set();
  const lastNight = addDays(today, 800);
  let event = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') event = {};
    else if (line === 'END:VEVENT') {
      if (event?.start) {
        const end = event.end && event.end > event.start ? event.end : addDays(event.start, 1);
        for (let night = event.start; night < end && night <= lastNight; night = addDays(night, 1)) {
          if (night >= addDays(today, -1)) nights.add(night);
          if (nights.size > MAX_NIGHTS) return null;
        }
      }
      event = null;
    } else if (event) {
      const [name, value] = [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1)];
      if (/^DTSTART(;|$)/.test(name)) event.start = compactDate(value);
      if (/^DTEND(;|$)/.test(name)) event.end = compactDate(value);
    }
  }
  return [...nights].sort();
}

export async function syncBookingCalendar(env, fetcher = fetch) {
  if (!env.BOOKING_ICAL_URL) return { ok: false, reason: 'BOOKING_ICAL_URL is not set' };
  const response = await fetcher(env.BOOKING_ICAL_URL, { headers: { 'User-Agent': 'borealone.com calendar sync' } });
  if (!response.ok) return { ok: false, reason: `Booking.com answered ${response.status}` };
  const nights = nightsFromIcal(await response.text());
  if (!nights) return { ok: false, reason: 'The Booking.com file is not a calendar' };
  const db = database(env);
  await db.batch([
    db.prepare("DELETE FROM house_blocks WHERE source = 'booking'"),
    ...nights.map(night => db.prepare("INSERT INTO house_blocks (night, source) VALUES (?, 'booking')").bind(night)),
    db.prepare('INSERT INTO house_sync (id, synced_at, nights) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET synced_at = excluded.synced_at, nights = excluded.nights')
      .bind(new Date().toISOString(), nights.length)
  ]);
  return { ok: true, nights: nights.length };
}

export async function blockedHouseNights(env) {
  const { results } = await database(env).withSession('first-primary')
    .prepare('SELECT DISTINCT night FROM house_blocks WHERE night >= ? ORDER BY night')
    .bind(propertyToday()).all();
  return results.map(row => row.night);
}

export async function houseStayBlocked(env, checkIn, checkOut) {
  const row = await database(env).withSession('first-primary')
    .prepare('SELECT night FROM house_blocks WHERE night >= ? AND night < ? LIMIT 1')
    .bind(checkIn, checkOut).first();
  return Boolean(row);
}

function ranges(nights) {
  const result = [];
  for (const night of nights) {
    const last = result.at(-1);
    if (last && last.end === night) last.end = addDays(night, 1);
    else result.push({ start: night, end: addDays(night, 1) });
  }
  return result;
}

// Direct bookings only (source 'manual'), for Booking.com to import.
// Booking.com's own reservations are left out so they never come back to it as a second block.
export async function houseCalendarIcs(env, now = new Date()) {
  const { results } = await database(env).withSession('first-primary')
    .prepare("SELECT night FROM house_blocks WHERE source = 'manual' AND night >= ? ORDER BY night")
    .bind(addDays(propertyToday(now), -30)).all();
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const compact = date => date.replaceAll('-', '');
  const events = ranges(results.map(row => row.night)).flatMap(({ start, end }) => [
    'BEGIN:VEVENT', `UID:${compact(start)}-${compact(end)}@borealone.com`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(start)}`, `DTEND;VALUE=DATE:${compact(end)}`,
    'SUMMARY:Not available (direct booking)', 'END:VEVENT'
  ]);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Boreal One AB//Yellow Aurora House//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    ...events, 'END:VCALENDAR', ''
  ].join('\r\n');
}
