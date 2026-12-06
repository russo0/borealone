import { addDays, isStayDate, stayNights } from '../../book/shared/stay-dates.mjs';

function parse(input) {
  const match = /^(\d{2})[./](\d{2})[./](\d{4})$/.exec(input || '');
  const date = match ? `${match[3]}-${match[2]}-${match[1]}` : input;
  if (!isStayDate(date)) throw new Error('Data inválida. Use DD.MM.AAAA ou AAAA-MM-DD.');
  return date;
}

// npm run casa -- bloquear 20.01.2027 25.01.2027   (chegada e saída: bloqueia as noites 20 a 24)
// npm run casa -- liberar 20.01.2027 25.01.2027
// npm run casa -- listar
export function houseCommand(args) {
  const [action, first, second, ...extra] = args;
  if (['listar', 'list'].includes(action) && first === undefined) {
    return {
      action: 'list',
      sql: "SELECT night, source FROM house_blocks WHERE night >= date('now', '-1 day') ORDER BY night, source; SELECT synced_at, nights FROM house_sync;"
    };
  }
  const actions = { bloquear: 'block', block: 'block', liberar: 'unblock', unblock: 'unblock' };
  if (!actions[action] || extra.length || first === undefined) {
    throw new Error('Use: npm run casa -- bloquear 20.01.2027 25.01.2027 | liberar 20.01.2027 25.01.2027 | listar');
  }
  const checkIn = parse(first);
  const checkOut = second === undefined ? addDays(checkIn, 1) : parse(second);
  const count = stayNights(checkIn, checkOut);
  if (!count) throw new Error('A saída precisa ser depois da chegada.');
  if (count > 366) throw new Error('Período longo demais. Use no máximo 366 noites por comando.');
  const nights = Array.from({ length: count }, (_, index) => addDays(checkIn, index));
  // Only strictly validated ISO dates enter SQL. No shell is used by the caller.
  const list = nights.map(night => `'${night}'`).join(', ');
  return {
    action: actions[action], checkIn, checkOut, nights,
    sql: actions[action] === 'block'
      ? `INSERT INTO house_blocks (night, source) VALUES ${nights.map(night => `('${night}', 'manual')`).join(', ')} ON CONFLICT(night, source) DO NOTHING; SELECT night FROM house_blocks WHERE source = 'manual' AND night IN (${list});`
      : `DELETE FROM house_blocks WHERE source = 'manual' AND night IN (${list}); SELECT night FROM house_blocks WHERE source = 'manual' AND night IN (${list});`
  };
}
