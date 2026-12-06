// "Right now / tonight" Aurora outlook for Överkalix.
// Solar wind: NOAA SWPC real-time 1-minute data (Bz, By, Bt, speed), scored with the same
// coupling and sustained-southward rules as Alex's aurora-substorm-monitor app.
// Sky: MET Norway cloud forecast for the night. No Kp: it is a 3-hour planetary average and
// says little about the substorms that make the displays seen from Lapland.
const LAT = 66.37;
const LON = 22.71;
const MAG_URL = 'https://services.swpc.noaa.gov/json/rtsw/rtsw_mag_1m.json';
const WIND_URL = 'https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json';
const CLOUD_URL = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`;
const USER_AGENT = 'borealone.com aurora outlook (info@borealone.com)';
const STALE_MINUTES = 15;

const number = value => (value === null || value === undefined || value === '' ? null : (Number.isFinite(Number(value)) ? Number(value) : null));
const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
export const noaaTime = value => {
  if (typeof value !== 'string') return NaN;
  const text = value.trim().replace(' ', 'T');
  return Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(text) ? text : `${text}Z`);
};

function series(rows, fields) {
  if (!Array.isArray(rows)) return [];
  return rows
    .filter(row => row && row.active !== false)
    .map(row => ({ t: noaaTime(row.time_tag), ...Object.fromEntries(fields.map(field => [field, number(row[field])])) }))
    .filter(row => Number.isFinite(row.t))
    .sort((a, b) => a.t - b.t);
}

export function solarWindNow(magRows, windRows, now = Date.now()) {
  const mag = series(magRows, ['bz_gsm', 'by_gsm', 'bt']).filter(row => row.bz_gsm !== null && row.by_gsm !== null);
  const wind = series(windRows, ['proton_speed']).filter(row => row.proton_speed !== null);
  const latest = mag.at(-1);
  const latestWind = wind.at(-1);
  if (!latest || !latestWind) return null;
  const age = Math.round((now - Math.min(latest.t, latestWind.t)) / 60000);
  const stale = age > STALE_MINUTES;
  const bz = latest.bz_gsm;
  const by = latest.by_gsm;
  const speed = latestWind.proton_speed;
  // Newell-style coupling, scaled 0–100 as in the app.
  const transverse = Math.hypot(by, bz);
  const clockAngle = transverse ? Math.acos(clamp(bz / transverse, -1, 1)) : 0;
  const coupling = speed ** (4 / 3) * transverse ** (2 / 3) * Math.sin(clockAngle / 2) ** (8 / 3);
  const driver = Math.round(clamp(((coupling - 4000) / 26000) * 100, 0, 100));
  const lastHour = mag.filter(row => row.t >= latest.t - 3600000);
  const south = lastHour.filter(row => row.bz_gsm <= -5).length;
  const sustainedSouth = lastHour.length >= 30 && south / lastHour.length >= 0.7;
  const minutesSouth = (() => { let count = 0; for (let i = mag.length - 1; i >= 0 && mag[i].bz_gsm < 0; i -= 1) count += 1; return count; })();
  const energized = mag.filter(row => row.t >= latest.t - 6 * 3600000 && row.bz_gsm <= -4 && row.bt !== null && row.bt >= 8).at(-1);
  const energyAge = energized ? Math.round((latest.t - energized.t) / 60000) : null;
  let level = 'quiet';
  if ((driver >= 65 && sustainedSouth) || (driver >= 80 && bz <= -5)) level = 'strong';
  else if (driver >= 35 || (sustainedSouth && speed >= 420) || (energyAge !== null && energyAge <= 180)) level = 'active';
  if (stale) level = 'unknown';
  return { level, bz: Math.round(bz * 10) / 10, by: Math.round(by * 10) / 10, bt: latest.bt === null ? null : Math.round(latest.bt * 10) / 10, speed: Math.round(speed), driver, minutesSouth, age, stale };
}

const zoneParts = date => Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Stockholm', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
}).formatToParts(date).map(part => [part.type, part.value]));

// The night that is ahead of us, or the one we are in: 18:00 to 04:00 local time.
export function tonight(now = new Date()) {
  const local = zoneParts(now);
  const evening = new Date(Date.UTC(+local.year, +local.month - 1, +local.day));
  if (+local.hour < 4) evening.setUTCDate(evening.getUTCDate() - 1);
  const date = evening.toISOString().slice(0, 10);
  const next = new Date(evening); next.setUTCDate(next.getUTCDate() + 1);
  const nextDate = next.toISOString().slice(0, 10);
  const inNight = time => {
    const part = zoneParts(time);
    const day = `${part.year}-${part.month}-${part.day}`;
    return (day === date && +part.hour >= 18) || (day === nextDate && +part.hour < 4);
  };
  return { date, month: +date.slice(5, 7), day: +date.slice(8, 10), inNight };
}

export function parseClouds(json) {
  const items = json?.properties?.timeseries;
  if (!Array.isArray(items)) return [];
  return items
    .map(item => ({ time: new Date(item.time), cloud: number(item.data?.instant?.details?.cloud_area_fraction) }))
    .filter(item => !Number.isNaN(item.time.getTime()) && item.cloud !== null);
}

// No real darkness from late April to mid August at 66°N.
const brightNights = ({ month, day }) => (month === 4 && day >= 25) || (month > 4 && month < 8) || (month === 8 && day < 15);

export function skyTonight(cloudRows, now = new Date()) {
  const night = tonight(now);
  if (brightNights(night)) return { date: night.date, bright: true };
  const hours = cloudRows.filter(row => night.inNight(row.time) && row.time.getTime() >= now.getTime() - 3600000);
  if (!hours.length) return { date: night.date, bright: false, cloud: null };
  const clearest = hours.reduce((best, row) => (row.cloud < best.cloud ? row : best));
  const average = Math.round(hours.reduce((sum, row) => sum + row.cloud, 0) / hours.length);
  const clearHours = hours.filter(row => row.cloud <= 45).length;
  return { date: night.date, bright: false, cloud: average, clearest: Math.round(clearest.cloud), clearestAt: clearest.time.toISOString(), clearHours };
}

// Plain-language verdict for visitors.
export function verdict(solar, sky) {
  if (sky.bright) return 'bright';
  if (sky.cloud === null || sky.cloud === undefined) return 'unknown';
  const clearWindow = sky.clearest <= 45;
  if (!clearWindow) return 'cloudy';
  if (solar && solar.level === 'strong') return 'great';
  if (solar && solar.level === 'active') return 'good';
  // At 66°N a dark, clear night often shows at least a band on the northern horizon.
  return 'possible';
}

export async function auroraForecast(fetcher = fetch, now = new Date()) {
  const get = url => fetcher(url, { headers: { 'User-Agent': USER_AGENT } }).then(response => (response.ok ? response.json() : null)).catch(() => null);
  const [mag, wind, clouds] = await Promise.all([get(MAG_URL), get(WIND_URL), get(CLOUD_URL)]);
  if (!clouds && !mag) throw new Error('Forecast sources unavailable');
  const solar = mag && wind ? solarWindNow(mag, wind, now.getTime()) : null;
  const sky = skyTonight(parseClouds(clouds), now);
  return { ok: true, updated: now.toISOString(), source: 'NOAA SWPC real-time solar wind · MET Norway cloud forecast', chance: verdict(solar, sky), solar, sky };
}
