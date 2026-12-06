import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { houseCommand } from './house-command.mjs';

const show = date => date.split('-').reverse().join('.');

try {
  const command = houseCommand(process.argv.slice(2));
  const result = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', [
    '--yes', 'wrangler@4.152.0', 'd1', 'execute', 'borealone-tour-calendar',
    '--remote', '--json', '--command', command.sql
  ], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    encoding: 'utf8', shell: false, timeout: 120000,
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
    maxBuffer: 4 * 1024 * 1024
  });
  if (result.error || result.status !== 0) {
    if (result.stderr) process.stderr.write(result.stderr);
    throw new Error('Não foi possível atualizar a Cloudflare. Confira sua conexão e o login (npx wrangler login).');
  }
  const statements = JSON.parse(result.stdout);
  if (!Array.isArray(statements) || !statements.length || statements.some(item => item.success !== true)) {
    throw new Error('A Cloudflare não confirmou a operação.');
  }
  if (command.action === 'list') {
    const rows = statements.at(-2).results;
    const sync = statements.at(-1).results[0];
    const manual = rows.filter(row => row.source === 'manual').map(row => show(row.night));
    const booking = rows.filter(row => row.source === 'booking').map(row => show(row.night));
    console.log(`Noites bloqueadas por você (reservas diretas):\n${manual.join('\n') || 'nenhuma'}\n`);
    console.log(`Noites ocupadas no Booking.com:\n${booking.join('\n') || 'nenhuma'}\n`);
    console.log(sync ? `Última sincronização com o Booking.com: ${new Date(sync.synced_at).toLocaleString('pt-BR', { timeZone: 'Europe/Stockholm' })}` : 'O Booking.com ainda não foi sincronizado.');
  } else {
    const rows = statements.at(-1).results.map(row => row.night);
    const ok = command.action === 'block' ? rows.length === command.nights.length : rows.length === 0;
    if (!ok) throw new Error('Não foi possível confirmar a alteração.');
    const what = command.action === 'block' ? 'bloqueadas' : 'liberadas';
    console.log(`Casa: ${command.nights.length} noite(s) ${what}, chegada ${show(command.checkIn)}, saída ${show(command.checkOut)}. O site e o link do calendário para o Booking.com já mostram a mudança.`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
