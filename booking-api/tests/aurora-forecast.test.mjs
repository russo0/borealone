import assert from 'node:assert/strict';
import test from 'node:test';
import { auroraForecast, skyTonight, solarWindNow, tonight, verdict } from '../src/aurora-forecast.js';

const now = new Date('2026-12-06T20:00:00Z'); // 21:00 in Överkalix
const minute = 60000;
const mag = (bz, minutes = 90) => Array.from({ length: minutes }, (_, index) => ({
  time_tag: new Date(now.getTime() - (minutes - index) * minute).toISOString().slice(0, 19), bz_gsm: bz, by_gsm: 2, bt: Math.abs(bz) + 3, active: true
}));
const wind = speed => [{ time_tag: new Date(now.getTime() - 2 * minute).toISOString().slice(0, 19), proton_speed: speed, active: true }];
const clouds = percent => ({ properties: { timeseries: [19, 20, 21, 22, 23, 26].map(hour => ({
  time: new Date(Date.UTC(2026, 11, 6, hour)).toISOString(), data: { instant: { details: { cloud_area_fraction: percent } } }
})) } });

test('tonight runs from 18:00 to 04:00 local time, also after midnight', () => {
  assert.equal(tonight(new Date('2026-12-06T12:00:00Z')).date, '2026-12-06');
  assert.equal(tonight(new Date('2026-12-07T01:30:00Z')).date, '2026-12-06');
  assert.equal(tonight(new Date('2026-12-07T05:00:00Z')).date, '2026-12-07');
});

test('sustained southward Bz with fast wind is strong; northward is quiet; old data is unknown', () => {
  assert.equal(solarWindNow(mag(-12), wind(600), now.getTime()).level, 'strong');
  assert.equal(solarWindNow(mag(4), wind(350), now.getTime()).level, 'quiet');
  assert.equal(solarWindNow(mag(-12), wind(600), now.getTime() + 60 * minute).level, 'unknown');
  assert.equal(solarWindNow(mag(-6), wind(450), now.getTime()).minutesSouth, 90);
});

test('clouds decide first; a clear dark night is at least possible at 66°N', async () => {
  const fetcher = (bz, speed, cloud) => async url => new Response(JSON.stringify(
    url.includes('mag') ? mag(bz) : url.includes('wind') ? wind(speed) : clouds(cloud)));
  assert.equal((await auroraForecast(fetcher(-12, 600, 10), now)).chance, 'great');
  assert.equal((await auroraForecast(fetcher(3, 350, 10), now)).chance, 'possible');
  assert.equal((await auroraForecast(fetcher(-12, 600, 100), now)).chance, 'cloudy');
  assert.equal(verdict(null, skyTonight([], new Date('2026-06-21T20:00:00Z'))), 'bright');
});
