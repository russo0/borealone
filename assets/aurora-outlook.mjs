// "Aurora in Överkalix" card. Fills #aurora-outlook from /api/aurora-forecast:
// real-time solar wind (Bz, speed) + tonight's clouds + the live sky camera on Alex's roof.
// Hides itself when the forecast is unavailable.
const ALLSKY = 'https://allsky.ivebeentolapland.space/allsky/images/latest.jpg';
// Stable link: always opens the channel's current live stream, even when YouTube assigns a new video ID.
const LIVE = 'https://www.youtube.com/@ivebeentolapland/live';
const locales = { en: 'en-GB', sv: 'sv-SE', pt: 'pt-BR', de: 'de-DE' };

const t = {
  en: { kicker: 'Aurora in Överkalix · live', now: 'Solar wind now', bz: 'Bz', speed: 'Speed', sky: 'Clouds tonight', clearest: 'clearest around {time} ({cloud}%)', camera: 'All-sky camera on our roof', watch: 'See the full image', youtube: 'Live roof camera on YouTube', source: 'Updated {time} · NOAA SWPC real-time solar wind and MET Norway. Conditions change by the minute.',
    level: { quiet: 'Quiet', active: 'Active', strong: 'Strong', unknown: 'No fresh data' },
    south: 'south for {n} min', north: 'pointing north',
    chance: { great: 'Excellent conditions right now', good: 'Good conditions tonight', possible: 'Possible, especially on the northern horizon', cloudy: 'Too cloudy tonight', bright: 'Nights are too bright', unknown: 'Checking the sky…' },
    note: { great: 'Strong solar wind coupling and clear sky: a substorm can light up the whole sky.', good: 'The solar wind is feeding energy in and there is a clear window tonight.', possible: 'At 66°N a dark, clear night often shows a band of Aurora to the north, and a substorm can always build.', cloudy: 'Heavy clouds over Överkalix. On a chase we drive to find gaps, and we tell you honestly when the night is not worth it.', bright: 'The Aurora season runs from late August to mid April.', unknown: 'Try again in a few minutes.' } },
  sv: { kicker: 'Norrsken i Överkalix · live', now: 'Solvinden nu', bz: 'Bz', speed: 'Hastighet', sky: 'Moln i kväll', clearest: 'klarast runt {time} ({cloud} %)', camera: 'Allsky-kamera på vårt tak', watch: 'Se hela bilden', youtube: 'Live takkamera på YouTube', source: 'Uppdaterad {time} · NOAA SWPC realtidsdata och MET Norway. Läget ändras från minut till minut.',
    level: { quiet: 'Lugn', active: 'Aktiv', strong: 'Stark', unknown: 'Inga färska data' },
    south: 'sydlig i {n} min', north: 'pekar norrut',
    chance: { great: 'Utmärkta förhållanden just nu', good: 'Goda förhållanden i kväll', possible: 'Möjligt, särskilt vid norra horisonten', cloudy: 'För molnigt i kväll', bright: 'Nätterna är för ljusa', unknown: 'Kollar himlen…' },
    note: { great: 'Stark koppling i solvinden och klar himmel: en substorm kan lysa upp hela himlen.', good: 'Solvinden matar in energi och det finns en klar lucka i kväll.', possible: 'På 66° N visar en mörk, klar natt ofta ett norrskensband i norr, och en substorm kan alltid byggas upp.', cloudy: 'Tjocka moln över Överkalix. På en tur kör vi för att hitta luckor, och vi säger ärligt när kvällen inte är värd det.', bright: 'Norrskenssäsongen pågår från slutet av augusti till mitten av april.', unknown: 'Försök igen om några minuter.' } },
  pt: { kicker: 'Aurora em Överkalix · ao vivo', now: 'Vento solar agora', bz: 'Bz', speed: 'Velocidade', sky: 'Nuvens hoje à noite', clearest: 'mais limpo por volta das {time} ({cloud}%)', camera: 'Câmera all-sky no nosso telhado', watch: 'Ver a imagem inteira', youtube: 'Câmera do telhado ao vivo no YouTube', source: 'Atualizado às {time} · vento solar em tempo real do NOAA SWPC e MET Norway. As condições mudam a cada minuto.',
    level: { quiet: 'Calmo', active: 'Ativo', strong: 'Forte', unknown: 'Sem dados recentes' },
    south: 'para o sul há {n} min', north: 'apontando para o norte',
    chance: { great: 'Condições excelentes agora', good: 'Boas condições hoje à noite', possible: 'Possível, principalmente no horizonte norte', cloudy: 'Nublado demais hoje', bright: 'As noites estão claras demais', unknown: 'Verificando o céu…' },
    note: { great: 'Acoplamento forte do vento solar e céu limpo: uma subtempestade pode iluminar o céu inteiro.', good: 'O vento solar está carregando energia e há uma janela de céu limpo hoje.', possible: 'A 66°N, uma noite escura e limpa costuma mostrar uma faixa de aurora ao norte, e uma subtempestade pode surgir a qualquer momento.', cloudy: 'Muitas nuvens sobre Överkalix. Numa caçada a gente dirige atrás de brechas, e avisa com sinceridade quando a noite não vale a pena.', bright: 'A temporada de aurora vai do fim de agosto até meados de abril.', unknown: 'Tente de novo em alguns minutos.' } },
  de: { kicker: 'Polarlicht in Överkalix · live', now: 'Sonnenwind jetzt', bz: 'Bz', speed: 'Geschwindigkeit', sky: 'Wolken heute Nacht', clearest: 'am klarsten gegen {time} ({cloud} %)', camera: 'Allsky-Kamera auf unserem Dach', watch: 'Ganzes Bild ansehen', youtube: 'Live-Dachkamera auf YouTube', source: 'Aktualisiert {time} · NOAA-SWPC-Echtzeitdaten und MET Norway. Die Lage ändert sich minütlich.',
    level: { quiet: 'Ruhig', active: 'Aktiv', strong: 'Stark', unknown: 'Keine aktuellen Daten' },
    south: 'seit {n} Min. südlich', north: 'zeigt nach Norden',
    chance: { great: 'Ausgezeichnete Bedingungen jetzt', good: 'Gute Bedingungen heute Nacht', possible: 'Möglich, besonders am nördlichen Horizont', cloudy: 'Heute Nacht zu bewölkt', bright: 'Die Nächte sind zu hell', unknown: 'Wir prüfen den Himmel…' },
    note: { great: 'Starke Sonnenwind-Kopplung und klarer Himmel: Ein Substurm kann den ganzen Himmel erleuchten.', good: 'Der Sonnenwind liefert Energie, und heute Nacht gibt es ein klares Fenster.', possible: 'Auf 66° N zeigt eine dunkle, klare Nacht oft ein Polarlichtband im Norden, und ein Substurm kann sich jederzeit aufbauen.', cloudy: 'Dichte Wolken über Överkalix. Auf einer Tour fahren wir zu Wolkenlücken und sagen ehrlich, wenn sich die Nacht nicht lohnt.', bright: 'Die Polarlichtsaison dauert von Ende August bis Mitte April.', unknown: 'Bitte in ein paar Minuten erneut versuchen.' } }
};
const colors = { great: 'text-aurora', good: 'text-aurora', possible: 'text-amber-300', cloudy: 'text-slate-300', bright: 'text-slate-300', unknown: 'text-slate-300' };
const levelColors = { strong: 'text-aurora', active: 'text-amber-300', quiet: 'text-slate-200', unknown: 'text-slate-500' };
const box = document.getElementById('aurora-outlook');
let data;

const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
function stat(label, value, extra, color = 'text-white') {
  const wrap = el('div', 'rounded-xl border border-white/10 bg-black/20 px-4 py-3');
  wrap.append(el('p', 'text-[11px] uppercase tracking-wider text-gray-500', label), el('p', `mt-1 text-lg font-semibold ${color}`, value));
  if (extra) wrap.append(el('p', 'mt-0.5 text-xs text-gray-400', extra));
  return wrap;
}

function render() {
  if (!box || !data) return;
  const language = document.documentElement.lang.split('-')[0];
  const text = t[language] || t.en;
  const locale = locales[language] || 'en-GB';
  const hour = iso => new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Stockholm' }).format(new Date(iso));
  const { solar, sky, chance } = data;

  const card = el('div', 'rounded-2xl border border-aurora/30 bg-[#08111c]/95 backdrop-blur p-5 md:p-6 shadow-2xl grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-5');
  const left = el('div');
  left.append(el('p', 'text-aurora text-xs font-bold tracking-[0.18em] uppercase', text.kicker),
    el('p', `mt-1 text-xl md:text-2xl font-semibold ${colors[chance] || colors.unknown}`, text.chance[chance] || text.chance.unknown),
    el('p', 'mt-1 text-sm text-gray-300', text.note[chance] || text.note.unknown));
  const stats = el('div', 'mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2');
  if (solar) {
    stats.append(stat(text.now, text.level[solar.level] || text.level.unknown, null, levelColors[solar.level]));
    stats.append(stat(text.bz, `${solar.bz > 0 ? '+' : ''}${solar.bz} nT`, solar.bz < 0 ? text.south.replace('{n}', solar.minutesSouth) : text.north, solar.bz <= -5 ? 'text-aurora' : 'text-white'));
    stats.append(stat(text.speed, `${solar.speed} km/s`));
  }
  if (sky && !sky.bright && sky.cloud !== null && sky.cloud !== undefined) {
    stats.append(stat(text.sky, `${sky.cloud}%`, text.clearest.replace('{time}', hour(sky.clearestAt)).replace('{cloud}', sky.clearest)));
  }
  stats.className = `mt-4 grid grid-cols-2 ${stats.children.length > 3 ? 'md:grid-cols-4' : 'md:grid-cols-3'} gap-2`;
  left.append(stats, el('p', 'mt-3 text-[11px] text-gray-500', text.source.replace('{time}', hour(data.updated))));

  const side = el('div', 'flex flex-col gap-2');
  const camera = el('a', 'group relative block overflow-hidden rounded-xl border border-white/10 bg-black aspect-square');
  camera.href = `${ALLSKY}?t=${Math.floor(Date.now() / 60000)}`; camera.target = '_blank'; camera.rel = 'noopener noreferrer';
  const image = el('img', 'h-full w-full object-cover');
  image.src = `${ALLSKY}?t=${Math.floor(Date.now() / 60000)}`;
  image.alt = text.camera;
  image.loading = 'lazy';
  image.addEventListener('error', () => camera.remove());
  const label = el('span', 'absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-3 pb-2 pt-8 text-xs text-white');
  label.append(el('span', 'block font-bold', `● ${text.camera}`), el('span', 'block text-gray-300 group-hover:text-white underline', text.watch));
  camera.append(image, label);
  const youtube = el('a', 'flex items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 px-3 py-2.5 text-xs font-bold text-white transition', `▶ ${text.youtube}`);
  youtube.href = LIVE; youtube.target = '_blank'; youtube.rel = 'noopener noreferrer';
  side.append(camera, youtube);

  card.append(left, side);
  box.replaceChildren(card);
  box.classList.remove('hidden');
}

async function load() {
  try {
    const response = await fetch('/api/aurora-forecast', { signal: AbortSignal.timeout(10000) });
    const result = await response.json();
    if (result.ok) { data = result; render(); }
  } catch { /* The card stays hidden. */ }
}

if (box) {
  load();
  setInterval(() => { if (!document.hidden) load(); }, 5 * 60000);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}
