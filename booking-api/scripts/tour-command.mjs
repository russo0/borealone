import { isStayDate } from '../../book/shared/stay-dates.mjs';

export function tourCommand(args) {
  const [action, input, ...extra] = args;
  if (extra.length) throw new Error('Use uma data por comando.');
  if (['listar', 'list'].includes(action) && input === undefined) {
    return { action: 'list', sql: 'SELECT date FROM tour_blocks ORDER BY date;' };
  }
  const actions = { bloquear: 'block', block: 'block', liberar: 'unblock', unblock: 'unblock' };
  if (!actions[action] || typeof input !== 'string') {
    throw new Error('Use: npm run tours -- bloquear 27.12.2026 | liberar 27.12.2026 | listar');
  }
  const match = /^(\d{2})[./](\d{2})[./](\d{4})$/.exec(input);
  const date = match ? `${match[3]}-${match[2]}-${match[1]}` : input;
  if (!isStayDate(date)) throw new Error('Data inválida. Use DD.MM.AAAA ou AAAA-MM-DD.');
  // Only a strictly validated ISO date enters SQL. No shell is used by the caller.
  return {
    action: actions[action], date,
    sql: actions[action] === 'block'
      ? `INSERT INTO tour_blocks (date) VALUES ('${date}') ON CONFLICT(date) DO NOTHING; SELECT date FROM tour_blocks WHERE date = '${date}';`
      : `DELETE FROM tour_blocks WHERE date = '${date}'; SELECT date FROM tour_blocks WHERE date = '${date}';`
  };
}
