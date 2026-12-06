import assert from 'node:assert/strict';
import test from 'node:test';
import { auroraForecast, outlook, parseKp, tonight } from '../src/aurora-forecast.js';

const now = new Date('2026-12-06T12:00:00Z'); // 13:00 in Överkalix
const kp = [
  { time_tag: '2026-12-06T12:00:00', kp: 1.0, observed: 'observed' },
  { time_tag: '2026-12-06T18:00:00', kp: 2.33, observed: 'predicted' },
  { time_tag: '2026-12-06T21:00:00', kp: 3.67, observed: 'predicted' },
  { time_tag: '2026-12-07T09:00:00', kp: 6, observed: 'predicted' }
];
const clouds = percent => ({ properties: { timeseries: [16, 18, 20, 22, 23, 26, 30].map(hour => ({
  time: new Date(Date.UTC(2026, 11, 6, hour)).toISOString(), data: { instant: { details: { cloud_area_fraction: percent } } }
})) } });

test('tonight runs from 18:00 to 04:00 local time, also after midnight', () => {
  assert.equal(tonight(now).date, '2026-12-06');
  assert.equal(tonight(new Date('2026-12-07T01:30:00Z')).date, '2026-12-06');
  assert.equal(tonight(new Date('2026-12-07T05:00:00Z')).date, '2026-12-07');
});

test('Kp from tonight only, both NOAA formats, and clouds decide the chance', async () => {
  assert.equal(parseKp([['time_tag', 'kp'], ['2026-12-06 21:00:00.000', '3.67']])[0].kp, 3.67);
  const fetcher = percent => async url => new Response(JSON.stringify(url.includes('swpc') ? kp : clouds(percent)));
  const clear = await auroraForecast(fetcher(10), now);
  assert.equal(clear.kpMax, 3.67);
  assert.equal(clear.chance, 'great');
  assert.equal((await auroraForecast(fetcher(100), now)).chance, 'low');
  assert.equal((await auroraForecast(fetcher(55), now)).chance, 'good');
  const gap = async url => { if (url.includes('swpc')) return new Response(JSON.stringify(kp)); const c = clouds(95); c.properties.timeseries[3].data.instant.details.cloud_area_fraction = 5; return new Response(JSON.stringify(c)); };
  assert.equal((await auroraForecast(gap, now)).chance, 'possible');
});

test('summer nights are reported as too bright', () => {
  assert.equal(outlook([], [], new Date('2026-06-21T12:00:00Z')).chance, 'bright');
});
