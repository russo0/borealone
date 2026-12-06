// "Real nights" photos and the guide section on the Aurora chase page.
// Texts follow the language chosen in the page header (the 'boreal:language' event).

const nights = [
  ['jukkasjarvi', 'Jukkasjärvi', 'col-span-2 md:col-span-3 md:row-span-2'],
  ['kangosjarvi', 'Kangosjärvi', 'col-span-2 md:col-span-3'],
  ['kiruna', 'Kiruna', 'md:col-span-2'],
  ['harads', 'Harads', 'md:col-span-1'],
  ['haparanda', 'Haparanda', 'col-span-2 md:col-span-3 md:hidden']
];

const t = {
  en: {
    nightsKicker: 'Real nights', nightsTitle: 'This is what the night can look like.',
    nightsDesc: 'Real people under the Aurora, photographed by Alex across Swedish Lapland. Shared with their permission.',
    guideKicker: 'Your guide', guideTitle: "Hi, I'm Alex.",
    guideText1: 'I saw the Northern Lights for the first time in 2013 and have been chasing them ever since. I moved to Swedish Lapland, and on every clear night I am still out photographing the Aurora in new places and new ways.',
    guideText2: 'On a private chase, I read the forecast with you, choose the route, set up the photos and share everything I have learned, so you can also take your own pictures of the lights.',
    guideTag1: 'English & Portuguese', guideTag2: 'Basic Spanish', guideTag3: 'Aurora photographer since 2013',
    whatsapp: 'Ask on WhatsApp', alt: 'Northern Lights in {place}'
  },
  sv: {
    nightsKicker: 'Riktiga kvällar', nightsTitle: 'Så här kan kvällen se ut.',
    nightsDesc: 'Riktiga människor under norrskenet, fotograferade av Alex runt om i Svenska Lappland. Visas med deras tillstånd.',
    guideKicker: 'Din guide', guideTitle: 'Hej, jag heter Alex.',
    guideText1: 'Jag såg norrskenet för första gången 2013 och har jagat det sedan dess. Jag flyttade till Svenska Lappland, och varje klar natt är jag fortfarande ute och fotograferar norrskenet på nya platser och på nya sätt.',
    guideText2: 'På en privat tur läser jag prognosen tillsammans med dig, väljer rutten, ordnar bilderna och delar allt jag har lärt mig, så att du också kan ta dina egna bilder av ljuset.',
    guideTag1: 'Engelska och portugisiska', guideTag2: 'Grundläggande spanska', guideTag3: 'Norrskensfotograf sedan 2013',
    whatsapp: 'Fråga på WhatsApp', alt: 'Norrsken i {place}'
  },
  pt: {
    nightsKicker: 'Noites reais', nightsTitle: 'É assim que a noite pode ser.',
    nightsDesc: 'Pessoas reais sob a Aurora, fotografadas pelo Alex pela Lapônia Sueca. Publicadas com a autorização delas.',
    guideKicker: 'Seu guia', guideTitle: 'Oi, eu sou o Alex.',
    guideText1: 'Vi a Aurora Boreal pela primeira vez em 2013 e desde então não parei de correr atrás dela. Me mudei para a Lapônia Sueca e, em toda noite de céu limpo, continuo saindo para fotografar a Aurora em lugares e jeitos diferentes.',
    guideText2: 'Numa caçada privada, eu leio a previsão com você, escolho o caminho, monto as fotos e compartilho tudo o que aprendi, para que você também consiga fotografar as luzes.',
    guideTag1: 'Inglês e português', guideTag2: 'Espanhol básico', guideTag3: 'Fotógrafo de Aurora desde 2013',
    whatsapp: 'Perguntar no WhatsApp', alt: 'Aurora Boreal em {place}'
  }
};

function render(next) {
  const language = t[next] ? next : 'en';
  const content = t[language];
  document.querySelectorAll('[data-tx]').forEach(node => {
    const value = content[node.dataset.tx];
    if (typeof value === 'string') node.textContent = value;
  });
  const grid = document.getElementById('tour-nights');
  if (!grid) return;
  if (!grid.children.length) {
    nights.forEach(([file, place, span]) => {
      const figure = document.createElement('figure');
      figure.className = `relative overflow-hidden rounded-xl border border-gray-800 bg-gray-950 ${span}`;
      const image = document.createElement('img');
      image.src = `../images/nights/${file}-800.webp`;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.className = 'h-full w-full min-h-40 md:min-h-52 object-cover';
      const caption = document.createElement('figcaption');
      caption.className = 'absolute left-3 bottom-2 text-xs font-semibold text-white drop-shadow';
      caption.textContent = place;
      figure.append(image, caption);
      grid.append(figure);
    });
  }
  [...grid.querySelectorAll('img')].forEach((image, index) => { image.alt = content.alt.replace('{place}', nights[index][1]); });
}

document.addEventListener('boreal:language', event => render(event.detail));
render(document.documentElement.lang.split('-')[0]);
