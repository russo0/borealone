import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tourCommand } from './tour-command.mjs';

try {
  const command = tourCommand(process.argv.slice(2));
  const result = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', [
    '--yes', 'wrangler@4.152.0', 'd1', 'execute', 'borealone-tour-calendar',
    '--remote', '--json', '--command', command.sql
  ], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    encoding: 'utf8', shell: false, timeout: 120000,
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
    maxBuffer: 2 * 1024 * 1024
  });
  if (result.error || result.status !== 0) {
    if (result.stderr) process.stderr.write(result.stderr);
    throw new Error('Não foi possível atualizar a Cloudflare. Confira sua conexão e o login (npx wrangler login).');
  }
  const statements = JSON.parse(result.stdout);
  if (!Array.isArray(statements) || !statements.length || statements.some(item => item.success !== true)) {
    throw new Error('A Cloudflare não confirmou a operação.');
  }
  const rows = statements.at(-1).results;
  if (!Array.isArray(rows)) throw new Error('Resposta inesperada da Cloudflare.');
  if (command.action === 'list') {
    console.log(rows.length ? `Datas bloqueadas para tours:\n${rows.map(row => row.date.split('-').reverse().join('.')).join('\n')}` : 'Nenhuma data bloqueada para tours.');
  } else {
    const blocked = rows.some(row => row.date === command.date);
    if (blocked !== (command.action === 'block')) throw new Error('Não foi possível confirmar a alteração.');
    const date = command.date.split('-').reverse().join('.');
    console.log(`${date}: ${blocked ? 'bloqueado' : 'liberado'} para tours. O site já consulta essa atualização, sem push ou novo deploy.`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
