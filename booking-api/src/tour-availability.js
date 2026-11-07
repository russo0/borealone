import { propertyToday } from '../../book/shared/stay-dates.mjs';

function calendar(env) {
  if (!env.TOUR_CALENDAR_DB) throw new Error('Tour calendar is not configured');
  // Each check starts at the primary, including immediately after a CLI update.
  return env.TOUR_CALENDAR_DB.withSession('first-primary');
}

export async function blockedTourDates(env) {
  const { results } = await calendar(env)
    .prepare('SELECT date FROM tour_blocks WHERE date >= ? ORDER BY date')
    .bind(propertyToday()).all();
  return results.map(row => row.date);
}

export async function tourDateBlocked(env, date) {
  const row = await calendar(env)
    .prepare('SELECT date FROM tour_blocks WHERE date = ? LIMIT 1')
    .bind(date).first();
  return Boolean(row);
}
