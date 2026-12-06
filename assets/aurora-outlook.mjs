// "Tonight in Överkalix" card: fills #aurora-outlook from /api/aurora-forecast and hides itself on failure.
const t = {
  en: { kicker: 'Tonight in Överkalix', kp: 'Kp forecast', cloud: 'Cloud cover', source: 'Updated {time} · NOAA SWPC and MET Norway. A forecast, not a promise.',
    chance: { great: 'Excellent chances', good: 'Good chances', possible: 'Possible with some luck', low: 'Low chances tonight', bright: 'Nights are too bright', unknown: 'Forecast not ready yet' },
    note: { great: 'Strong activity and clear skies. A night worth going out for.', good: 'Activity and clouds look promising for a chase.', possible: 'A chase can find gaps in the clouds.', low: 'Heavy clouds or very low activity. I will tell you honestly if the night is not worth it.', bright: 'The Aurora season runs from late August to mid April.', unknown: 'Check again later today.' } },
  sv: { kicker: 'I kväll i Överkalix', kp: 'Kp-prognos', cloud: 'Molntäcke', source: 'Uppdaterad {time} · NOAA SWPC och MET Norway. En prognos, inget löfte.',
    chance: { great: 'Utmärkta chanser', good: 'Goda chanser', possible: 'Möjligt med lite tur', low: 'Små chanser i kväll', bright: 'Nätterna är för ljusa', unknown: 'Prognosen är inte klar än' },
    note: { great: 'Stark aktivitet och klar himmel. En kväll värd att gå ut.', good: 'Aktivitet och moln ser lovande ut för en tur.', possible: 'En tur kan hitta luckor i molnen.', low: 'Tjocka moln eller mycket låg aktivitet. Jag säger ärligt om kvällen inte är värd det.', bright: 'Norrskenssäsongen pågår från slutet av augusti till mitten av april.', unknown: 'Titta igen senare i dag.' } },
  pt: { kicker: 'Hoje à noite em Överkalix', kp: 'Previsão de Kp', cloud: 'Nuvens', source: 'Atualizado às {time} · NOAA SWPC e MET Norway. É uma previsão, não uma promessa.',
    chance: { great: 'Chances excelentes', good: 'Boas chances', possible: 'Possível, com um pouco de sorte', low: 'Poucas chances hoje', bright: 'As noites estão claras demais', unknown: 'Previsão ainda não disponível' },
    note: { great: 'Atividade forte e céu limpo. Uma noite que vale a pena.', good: 'Atividade e nuvens parecem boas para uma caçada.', possible: 'Uma caçada pode encontrar brechas nas nuvens.', low: 'Muitas nuvens ou atividade muito baixa. Eu aviso com sinceridade se a noite não valer a pena.', bright: 'A temporada de Aurora vai do fim de agosto até meados de abril.', unknown: 'Confira de novo mais tarde.' } },
  de: { kicker: 'Heute Nacht in Överkalix', kp: 'Kp-Prognose', cloud: 'Bewölkung', source: 'Aktualisiert {time} · NOAA SWPC und MET Norway. Eine Prognose, kein Versprechen.',
    chance: { great: 'Ausgezeichnete Chancen', good: 'Gute Chancen', possible: 'Mit etwas Glück möglich', low: 'Geringe Chancen heute', bright: 'Die Nächte sind zu hell', unknown: 'Prognose noch nicht verfügbar' },
    note: { great: 'Starke Aktivität und klarer Himmel. Eine Nacht, die sich lohnt.', good: 'Aktivität und Wolken sehen gut für eine Tour aus.', possible: 'Eine Tour kann Wolkenlücken finden.', low: 'Dichte Wolken oder sehr geringe Aktivität. Ich sage Ihnen ehrlich, wenn sich die Nacht nicht lohnt.', bright: 'Die Polarlichtsaison dauert von Ende August bis Mitte April.', unknown: 'Schauen Sie später noch einmal vorbei.' } }
};
const colors = { great: 'text-aurora', good: 'text-aurora', possible: 'text-amber-300', low: 'text-slate-300', bright: 'text-slate-300', unknown: 'text-slate-300' };
const box = document.getElementById('aurora-outlook');
let data;

function render() {
  if (!box || !data) return;
  const language = document.documentElement.lang.split('-')[0];
  const text = t[language] || t.en;
  const set = (key, value) => { const node = box.querySelector(`[data-ao="${key}"]`); if (node) node.textContent = value; };
  set('kicker', text.kicker);
  set('chance', text.chance[data.chance] || text.chance.unknown);
  box.querySelector('[data-ao="chance"]').className = `mt-1 text-xl md:text-2xl font-semibold ${colors[data.chance] || colors.unknown}`;
  set('note', text.note[data.chance] || text.note.unknown);
  set('kpLabel', text.kp); set('cloudLabel', text.cloud);
  set('kp', data.kpMax == null ? '–' : data.kpMax.toFixed(1));
  set('cloud', data.cloud == null ? '–' : `${data.cloud}%`);
  const time = new Intl.DateTimeFormat({ en: 'en-GB', pt: 'pt-BR', sv: 'sv-SE', de: 'de-DE' }[language] || 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Stockholm' }).format(new Date(data.updated));
  set('source', text.source.replace('{time}', time));
  box.classList.remove('hidden');
}

if (box) {
  fetch('/api/aurora-forecast', { signal: AbortSignal.timeout(10000) })
    .then(response => response.ok ? response.json() : Promise.reject(new Error('unavailable')))
    .then(result => { if (result.ok) { data = result; render(); } })
    .catch(() => {});
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}
