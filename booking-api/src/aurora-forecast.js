// Tonight's Aurora outlook for Överkalix: NOAA's planetary Kp forecast plus the cloud forecast from MET Norway.
const LAT = 66.37;
const LON = 22.71;
const KP_URL = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json';
const CLOUD_URL = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`;
const USER_AGENT = 'borealone.com aurora outlook (info@borealone.com)';

const zoneParts = date => Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Stockholm', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
}).formatToParts(date).map(part => [part.type, part.value]));

// The night that is ahead of us, or the one we are in: 18:00 to 04:00 local time.
export function tonight(now = new Date()) {
  const local = zoneParts(now);
  const evening = new Date(Date.UTC(+local.year, +local.month - 1, +local.day));
  if (+local.hour < 4) evening.setUTCDate(evening.getUTCDate() - 1);
  const date = evening.toISOString().slice(0, 10);
  const inNight = time => {
    const part = zoneParts(time);
    const day = `${part.year}-${part.month}-${part.day}`;
    const next = new Date(evening); next.setUTCDate(next.getUTCDate() + 1);
    return (day === date && +part.hour >= 18) || (day === next.toISOString().slice(0, 10) && +part.hour < 4);
  };
  return { date, month: +date.slice(5, 7), day: +date.slice(8, 10), inNight };
}

export function parseKp(json) {
  if (!Array.isArray(json)) return [];
  const rows = Array.isArray(json[0]) ? json.slice(1).map(([time_tag, kp]) => ({ time_tag, kp })) : json;
  return rows
    .map(row => ({ time: new Date(`${String(row.time_tag).replace(' ', 'T')}Z`), kp: Number(row.kp) }))
    .filter(row => !Number.isNaN(row.time.getTime()) && Number.isFinite(row.kp));
}

export function parseClouds(json) {
  const series = json?.properties?.timeseries;
  if (!Array.isArray(series)) return [];
  return series
    .map(item => ({ time: new Date(item.time), cloud: Number(item.data?.instant?.details?.cloud_area_fraction) }))
    .filter(item => !Number.isNaN(item.time.getTime()) && Number.isFinite(item.cloud));
}

// No real darkness from late April to mid August at 66°N.
const brightNights = ({ month, day }) => (month === 4 && day >= 25) || (month > 4 && month < 8) || (month === 8 && day < 15);

export function outlook(kpRows, cloudRows, now = new Date()) {
  const night = tonight(now);
  if (brightNights(night)) return { date: night.date, chance: 'bright', kpMax: null, cloud: null };
  // A 3-hour Kp block counts when it overlaps the night (its start or its middle falls inside).
  const kp = kpRows.filter(row => night.inNight(row.time) || night.inNight(new Date(row.time.getTime() + 90 * 60000)));
  const clouds = cloudRows.filter(row => night.inNight(row.time));
  const kpMax = kp.length ? Math.max(...kp.map(row => row.kp)) : null;
  const cloud = clouds.length ? Math.round(clouds.reduce((sum, row) => sum + row.cloud, 0) / clouds.length) : null;
  const clearest = clouds.length ? Math.round(Math.min(...clouds.map(row => row.cloud))) : null;
  let chance = 'unknown';
  if (kpMax !== null && cloud !== null) {
    if (clearest > 85) chance = 'low';
    else if (cloud <= 35) chance = kpMax >= 3 ? 'great' : kpMax >= 1.67 ? 'good' : 'possible';
    else if (cloud <= 70) chance = kpMax >= 2.67 ? 'good' : 'possible';
    // Mostly cloudy, but a clear spell during the night is still worth a chase.
    else chance = kpMax >= 4 || (clearest <= 30 && kpMax >= 2) ? 'possible' : 'low';
  }
  return { date: night.date, chance, kpMax, cloud, clearest };
}

export async function auroraForecast(fetcher = fetch, now = new Date()) {
  const [kpResponse, cloudResponse] = await Promise.all([
    fetcher(KP_URL, { headers: { 'User-Agent': USER_AGENT } }),
    fetcher(CLOUD_URL, { headers: { 'User-Agent': USER_AGENT } })
  ]);
  if (!kpResponse.ok || !cloudResponse.ok) throw new Error('Forecast source unavailable');
  const result = outlook(parseKp(await kpResponse.json()), parseClouds(await cloudResponse.json()), now);
  return { ok: true, updated: now.toISOString(), source: 'NOAA SWPC Kp forecast · MET Norway cloud forecast', ...result };
}
