// Gallery, direct-booking offer, amenities, reviews and policy answers for the house page.
// Texts follow the language chosen in the page header (the 'boreal:language' event).

const WHATSAPP = 'https://wa.me/46760076973';

const photos = [
  ['living-2', 'living2'], ['exterior-summer', 'exteriorSummer'], ['house-winter', 'houseWinter'],
  ['bedroom-3', 'bedroom3'], ['sauna', 'sauna'], ['house-aurora', 'houseAurora'], ['living-1', 'living1'], ['dining', 'dining'], ['kitchen-2', 'kitchen2'], ['kitchen-1', 'kitchen1'],
  ['bedroom-1', 'bedroom1'], ['bedroom-2', 'bedroom2'],
  ['shower-sauna', 'showerSauna'], ['bathroom', 'bathroom'], ['garage', 'garage'], ['river-aurora', 'riverAurora'],
  ['house-aurora-portrait', 'houseAuroraPortrait']
];

const reviews = [
  { name: 'Dang Khoa', country: 'de', date: '2026-12', lang: 'en', text: 'The house was very cozy and spacious, it has everything you could possibly need and we loved everything about it. Alex and Natalia were always there for us and available at any time.' },
  { name: 'Mikhail', country: 'de', date: '2026-09', lang: 'en', text: 'Absolutely wonderful place — it exceeded all my expectations. The house is beautiful, very cozy and thoughtfully furnished, with a warm, homelike atmosphere.' },
  { name: 'Daniel', country: 'de', date: '2026-10', lang: 'de', text: 'Ein tolles Ferienhaus, super sauber, mit Liebe eingerichtet und einfach schön. Man fühlt sich sofort angekommen.' },
  { name: 'Vibeke', country: 'no', date: '2026-10', lang: 'sv', text: 'Perfekt och mycket större och bättre än bilderna. Bra kommunikation och super service.' },
  { name: 'Niko', country: 'fi', date: '2026-09', lang: 'en', text: 'Easy to check-in with a code and caring host. Very spacious house. Hotel level bedsheets, pillows and blankets.' },
  { name: 'Jörg', country: 'de', date: '2026-09', lang: 'de', text: 'Es fehlte an nichts, alles war sehr sauber und die Betten waren gemacht, Handtücher waren vorhanden.' }
];

const reviewTranslations = {
  en: {
    Daniel: 'A great holiday home, spotless, lovingly furnished and simply beautiful. You feel at home straight away.',
    Vibeke: 'Perfect, and much bigger and better than the pictures. Great communication and super service.',
    'Jörg': 'Nothing was missing, everything was very clean, the beds were made and towels were provided.'
  },
  sv: {
    'Dang Khoa': 'Huset var väldigt mysigt och rymligt, det har allt man kan tänkas behöva och vi älskade allt med det. Alex och Natalia fanns alltid där för oss och var tillgängliga när som helst.',
    Mikhail: 'En helt underbar plats som överträffade alla mina förväntningar. Huset är vackert, mysigt och omsorgsfullt inrett, med en varm och hemtrevlig känsla.',
    Daniel: 'Ett fantastiskt fritidshus, superrent, kärleksfullt inrett och helt enkelt vackert. Man känner sig hemma direkt.',
    Niko: 'Enkel incheckning med kod och en omtänksam värd. Mycket rymligt hus. Sängkläder, kuddar och täcken av hotellstandard.',
    'Jörg': 'Ingenting saknades, allt var mycket rent, sängarna var bäddade och handdukar fanns.'
  },
  pt: {
    'Dang Khoa': 'A casa era muito aconchegante e espaçosa, tem tudo o que você poderia precisar e nós amamos tudo nela. Alex e Natalia estavam sempre presentes e disponíveis a qualquer hora.',
    Mikhail: 'Um lugar absolutamente maravilhoso, superou todas as minhas expectativas. A casa é linda, muito aconchegante e decorada com cuidado, com um clima caloroso de lar.',
    Daniel: 'Uma ótima casa de férias, super limpa, decorada com carinho e simplesmente linda. Você se sente em casa na hora.',
    Vibeke: 'Perfeita, e muito maior e melhor do que nas fotos. Ótima comunicação e serviço excelente.',
    Niko: 'Check-in fácil com código e anfitrião atencioso. Casa muito espaçosa. Lençóis, travesseiros e cobertores de nível de hotel.',
    'Jörg': 'Não faltava nada, tudo estava muito limpo, as camas estavam feitas e havia toalhas.'
  },
  de: {
    'Dang Khoa': 'Das Haus war sehr gemütlich und geräumig, es hat alles, was man nur brauchen könnte, und wir haben alles daran geliebt. Alex und Natalia waren immer für uns da und jederzeit erreichbar.',
    Mikhail: 'Ein absolut wunderbarer Ort, der alle meine Erwartungen übertroffen hat. Das Haus ist schön, sehr gemütlich und liebevoll eingerichtet, mit einer warmen, wohnlichen Atmosphäre.',
    Vibeke: 'Perfekt und viel größer und schöner als auf den Bildern. Gute Kommunikation und super Service.',
    Niko: 'Einfacher Check-in mit Code und ein fürsorglicher Gastgeber. Sehr geräumiges Haus. Bettwäsche, Kissen und Decken in Hotelqualität.'
  }
};

const t = {
  en: {
    galleryKicker: 'Inside the house', galleryTitle: 'Take a look around.', galleryHint: 'Tap a photo to see it larger.', showAll: 'Show all {n} photos',
    close: 'Close', previous: 'Previous photo', next: 'Next photo',
    captions: { houseAurora: 'Aurora over the house', exteriorSummer: 'The house in summer', houseWinter: 'Winter arrival', living2: 'Living room with sofa bed', living1: 'Living room', dining: 'Dining room', kitchen2: 'Kitchen and breakfast table', kitchen1: 'Fully equipped kitchen', bedroom3: 'King bedroom', bedroom1: 'Bedroom', bedroom2: 'Hotel-quality bedding', sauna: 'Private sauna', showerSauna: 'Shower and sauna room', bathroom: 'Bathroom', garage: 'Covered garage', riverAurora: 'Aurora by the river nearby', houseAuroraPortrait: 'Aurora corona above the house' },
    directKicker: 'Book direct', directTitle: 'The best price is here.', directPrice: '15% below the Booking.com price',
    directPriceNote: 'Prices change with the season. Send your dates and I will reply with your exact price before you pay.',
    perks: ['Your exact price, confirmed personally for your dates', '20% off a private Aurora chase during your stay', 'Free Northern Lights ebook for stays of 5 nights or more', 'Talk directly with your host on WhatsApp'],
    directTip: 'For the best chance to see the Aurora, stay at least 5 nights. Clear skies come and go, and more nights mean more chances.',
    directCta: 'Request your dates', whatsapp: 'Ask on WhatsApp',
    amenKicker: 'Amenities', amenTitle: 'What the house includes.',
    amenities: ['Bed linen and towels', 'Private sauna', 'Fully equipped kitchen', 'Dishwasher', 'Washing machine', 'Dining room', 'TV (no streaming services)', 'Wi-Fi', 'Free private parking', 'Covered garage', 'Self check-in with a door code', 'Pets by arrangement'],
    revKicker: 'Guest reviews', revTitle: 'What recent guests said.', revNote: 'Every review shown here comes from a completed stay booked on Booking.com.',
    revLink: 'Read all reviews on Booking.com', translated: 'Translation', original: 'Original',
    countries: { de: 'Germany', no: 'Norway', fi: 'Finland' }, locale: 'en-GB',
    faqPayQ: 'How do I pay for a direct booking?', faqPayA: 'Once I confirm your dates, you receive a secure Stripe payment link. Your booking is confirmed when the payment is complete.',
    faqCancelQ: 'What is the cancellation policy?', faqCancelA: 'Free cancellation up to 7 days before arrival. Cancellations within 7 days of arrival are not refunded.',
    faqNightsQ: 'How many nights should I stay?', faqNightsA: 'One night works well as a stop on the E10. For the Northern Lights, we recommend 5 nights or more, so you have several chances of clear skies.'
  },
  sv: {
    galleryKicker: 'Inne i huset', galleryTitle: 'Ta en titt.', galleryHint: 'Tryck på en bild för att se den större.', showAll: 'Visa alla {n} bilder',
    close: 'Stäng', previous: 'Föregående bild', next: 'Nästa bild',
    captions: { houseAurora: 'Norrsken över huset', exteriorSummer: 'Huset på sommaren', houseWinter: 'Ankomst på vintern', living2: 'Vardagsrum med bäddsoffa', living1: 'Vardagsrum', dining: 'Matrum', kitchen2: 'Kök och frukostbord', kitchen1: 'Fullt utrustat kök', bedroom3: 'Sovrum med king size-säng', bedroom1: 'Sovrum', bedroom2: 'Sängkläder av hotellstandard', sauna: 'Privat bastu', showerSauna: 'Dusch och bastu', bathroom: 'Badrum', garage: 'Garage', riverAurora: 'Norrsken vid älven i närheten', houseAuroraPortrait: 'Norrskenskorona över huset' },
    directKicker: 'Boka direkt', directTitle: 'Bästa priset finns här.', directPrice: '15 % lägre än priset på Booking.com',
    directPriceNote: 'Priserna varierar med säsongen. Skicka dina datum så svarar jag med ditt exakta pris innan du betalar.',
    perks: ['Ditt exakta pris, bekräftat personligen för dina datum', '20 % rabatt på en privat norrskenstur under vistelsen', 'Gratis e-bok om norrsken vid vistelser på 5 nätter eller mer', 'Prata direkt med din värd på WhatsApp'],
    directTip: 'För bäst chans att se norrsken, stanna minst 5 nätter. Klar himmel kommer och går, och fler nätter ger fler chanser.',
    directCta: 'Skicka dina datum', whatsapp: 'Fråga på WhatsApp',
    amenKicker: 'Bekvämligheter', amenTitle: 'Det här ingår i huset.',
    amenities: ['Sängkläder och handdukar', 'Privat bastu', 'Fullt utrustat kök', 'Diskmaskin', 'Tvättmaskin', 'Matrum', 'TV (utan streamingtjänster)', 'Wi-Fi', 'Gratis privat parkering', 'Garage', 'Självincheckning med dörrkod', 'Husdjur efter överenskommelse'],
    revKicker: 'Gästrecensioner', revTitle: 'Vad våra senaste gäster säger.', revNote: 'Alla recensioner här kommer från genomförda vistelser bokade via Booking.com.',
    revLink: 'Läs alla recensioner på Booking.com', translated: 'Översättning', original: 'Original',
    countries: { de: 'Tyskland', no: 'Norge', fi: 'Finland' }, locale: 'sv-SE',
    faqPayQ: 'Hur betalar jag en direktbokning?', faqPayA: 'När jag har bekräftat dina datum får du en säker betallänk via Stripe. Bokningen är bekräftad när betalningen är klar.',
    faqCancelQ: 'Vilka avbokningsregler gäller?', faqCancelA: 'Kostnadsfri avbokning fram till 7 dagar före ankomst. Avbokningar senare än 7 dagar före ankomst återbetalas inte.',
    faqNightsQ: 'Hur många nätter bör jag stanna?', faqNightsA: 'En natt passar bra som stopp längs E10. För norrsken rekommenderar vi 5 nätter eller mer, så att du får flera chanser till klar himmel.'
  },
  pt: {
    galleryKicker: 'Por dentro da casa', galleryTitle: 'Dê uma olhada.', galleryHint: 'Toque numa foto para ver maior.', showAll: 'Ver todas as {n} fotos',
    close: 'Fechar', previous: 'Foto anterior', next: 'Próxima foto',
    captions: { houseAurora: 'Aurora sobre a casa', exteriorSummer: 'A casa no verão', houseWinter: 'Chegada no inverno', living2: 'Sala com sofá-cama', living1: 'Sala de estar', dining: 'Sala de jantar', kitchen2: 'Cozinha e mesa do café', kitchen1: 'Cozinha completa', bedroom3: 'Quarto com cama king', bedroom1: 'Quarto', bedroom2: 'Roupa de cama de hotel', sauna: 'Sauna privativa', showerSauna: 'Chuveiro e sauna', bathroom: 'Banheiro', garage: 'Garagem coberta', riverAurora: 'Aurora no rio aqui perto', houseAuroraPortrait: 'Coroa de aurora sobre a casa' },
    directKicker: 'Reserve direto', directTitle: 'O melhor preço está aqui.', directPrice: '15% abaixo do preço do Booking.com',
    directPriceNote: 'Os preços mudam conforme a época do ano. Envie suas datas e eu respondo com o valor exato antes do pagamento.',
    perks: ['Seu valor exato, confirmado pessoalmente para as suas datas', '20% de desconto numa caçada privada à Aurora durante a estadia', 'Ebook grátis sobre a Aurora Boreal para estadias de 5 noites ou mais', 'Fale direto com o anfitrião pelo WhatsApp'],
    directTip: 'Para ter a melhor chance de ver a Aurora, fique pelo menos 5 noites. O céu limpo vai e volta, e mais noites significam mais chances.',
    directCta: 'Solicitar minhas datas', whatsapp: 'Perguntar no WhatsApp',
    amenKicker: 'Comodidades', amenTitle: 'O que a casa oferece.',
    amenities: ['Roupa de cama e toalhas', 'Sauna privativa', 'Cozinha completa e equipada', 'Lava-louça', 'Máquina de lavar roupa', 'Sala de jantar', 'TV (sem serviços de streaming)', 'Wi-Fi', 'Estacionamento privativo gratuito', 'Garagem coberta', 'Check-in sem contato com código na porta', 'Animais mediante combinação'],
    revKicker: 'Avaliações', revTitle: 'O que os hóspedes recentes disseram.', revNote: 'Todas as avaliações aqui vêm de estadias concluídas, reservadas pelo Booking.com.',
    revLink: 'Ler todas as avaliações no Booking.com', translated: 'Tradução', original: 'Original',
    countries: { de: 'Alemanha', no: 'Noruega', fi: 'Finlândia' }, locale: 'pt-BR',
    faqPayQ: 'Como pago uma reserva direta?', faqPayA: 'Depois que eu confirmar suas datas, você recebe um link de pagamento seguro do Stripe. A reserva fica confirmada quando o pagamento é concluído.',
    faqCancelQ: 'Qual é a política de cancelamento?', faqCancelA: 'Cancelamento gratuito até 7 dias antes da chegada. Cancelamentos com menos de 7 dias não são reembolsados.',
    faqNightsQ: 'Quantas noites devo ficar?', faqNightsA: 'Uma noite funciona bem como parada na E10. Para a Aurora Boreal, recomendamos 5 noites ou mais, para ter várias chances de céu limpo.'
  },
  de: {
    galleryKicker: 'Im Haus', galleryTitle: 'Schauen Sie sich um.', galleryHint: 'Tippen Sie auf ein Foto, um es größer zu sehen.', showAll: 'Alle {n} Fotos anzeigen',
    close: 'Schließen', previous: 'Vorheriges Foto', next: 'Nächstes Foto',
    captions: { houseAurora: 'Polarlichter über dem Haus', exteriorSummer: 'Das Haus im Sommer', houseWinter: 'Ankunft im Winter', living2: 'Wohnzimmer mit Schlafsofa', living1: 'Wohnzimmer', dining: 'Esszimmer', kitchen2: 'Küche und Frühstückstisch', kitchen1: 'Voll ausgestattete Küche', bedroom3: 'Schlafzimmer mit Kingsize-Bett', bedroom1: 'Schlafzimmer', bedroom2: 'Bettwäsche in Hotelqualität', sauna: 'Private Sauna', showerSauna: 'Dusche und Sauna', bathroom: 'Badezimmer', garage: 'Garage', riverAurora: 'Polarlichter am nahen Fluss', houseAuroraPortrait: 'Polarlichtkorona über dem Haus' },
    directKicker: 'Direkt buchen', directTitle: 'Hier gibt es den besten Preis.', directPrice: '15 % günstiger als auf Booking.com',
    directPriceNote: 'Die Preise ändern sich mit der Saison. Senden Sie Ihre Daten, und ich antworte mit Ihrem genauen Preis, bevor Sie zahlen.',
    perks: ['Ihr genauer Preis, persönlich für Ihre Daten bestätigt', '20 % Rabatt auf eine private Polarlichttour während Ihres Aufenthalts', 'Kostenloses Polarlicht-E-Book ab 5 Nächten', 'Direkter Kontakt mit dem Gastgeber per WhatsApp'],
    directTip: 'Für die besten Chancen auf Polarlichter empfehlen wir mindestens 5 Nächte. Klarer Himmel kommt und geht, und mehr Nächte bedeuten mehr Chancen.',
    directCta: 'Ihre Daten anfragen', whatsapp: 'Per WhatsApp fragen',
    amenKicker: 'Ausstattung', amenTitle: 'Das bietet das Haus.',
    amenities: ['Bettwäsche und Handtücher', 'Private Sauna', 'Voll ausgestattete Küche', 'Geschirrspüler', 'Waschmaschine', 'Esszimmer', 'TV (ohne Streamingdienste)', 'WLAN', 'Kostenloser privater Parkplatz', 'Garage', 'Self-Check-in mit Türcode', 'Haustiere nach Absprache'],
    revKicker: 'Gästebewertungen', revTitle: 'Das sagen unsere letzten Gäste.', revNote: 'Alle Bewertungen hier stammen von abgeschlossenen Aufenthalten, gebucht über Booking.com.',
    revLink: 'Alle Bewertungen auf Booking.com lesen', translated: 'Übersetzung', original: 'Original',
    countries: { de: 'Deutschland', no: 'Norwegen', fi: 'Finnland' }, locale: 'de-DE',
    faqPayQ: 'Wie bezahle ich eine Direktbuchung?', faqPayA: 'Sobald ich Ihre Daten bestätigt habe, erhalten Sie einen sicheren Zahlungslink über Stripe. Die Buchung ist mit Abschluss der Zahlung bestätigt.',
    faqCancelQ: 'Wie sind die Stornierungsbedingungen?', faqCancelA: 'Kostenlose Stornierung bis 7 Tage vor Anreise. Stornierungen innerhalb von 7 Tagen vor Anreise werden nicht erstattet.',
    faqNightsQ: 'Wie viele Nächte sollte ich bleiben?', faqNightsA: 'Eine Nacht passt gut als Zwischenstopp an der E10. Für Polarlichter empfehlen wir 5 Nächte oder mehr, damit Sie mehrere Chancen auf klaren Himmel haben.'
  }
};

const $ = id => document.getElementById(id);
let language = 'en';
let current = 0;

function text(node, value) { if (node) node.textContent = value; }

function renderGallery(content) {
  const grid = $('house-gallery');
  if (!grid) return;
  if (!grid.children.length) {
    photos.forEach(([file], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `group relative overflow-hidden rounded-xl border border-white/10 bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-aurora ${index === 0 ? 'col-span-2 row-span-2' : ''} ${index > 8 ? 'max-md:hidden' : ''}`;
      const image = document.createElement('img');
      image.src = `../images/house/${file}-800.webp`;
      if (index === 0) image.src = `../images/house/${file}.webp`;
      image.loading = index < 5 ? 'eager' : 'lazy';
      image.decoding = 'async';
      image.className = 'h-full w-full object-cover aspect-[4/3] transition duration-500 group-hover:scale-105';
      const label = document.createElement('span');
      label.className = 'absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-6 text-left text-xs font-semibold text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition';
      button.append(image, label);
      button.addEventListener('click', () => openLightbox(index));
      grid.append(button);
    });
  }
  [...grid.children].forEach((button, index) => {
    const caption = content.captions[photos[index][1]];
    button.querySelector('img').alt = caption;
    button.querySelector('span').textContent = caption;
    button.setAttribute('aria-label', caption);
  });
}

function showPhoto() {
  const content = t[language];
  const [file, key] = photos[current];
  $('lightbox-image').src = `../images/house/${file}.webp`;
  $('lightbox-image').alt = content.captions[key];
  text($('lightbox-caption'), `${content.captions[key]} · ${current + 1}/${photos.length}`);
}

function openLightbox(index) {
  current = index;
  showPhoto();
  $('house-lightbox').showModal();
}

function step(delta) {
  current = (current + delta + photos.length) % photos.length;
  showPhoto();
}

function renderList(id, items, icon) {
  const list = $(id);
  if (!list) return;
  list.replaceChildren(...items.map(item => {
    const li = document.createElement('li');
    li.className = 'flex items-start gap-3 text-sm text-slate-200';
    const mark = document.createElement('span');
    mark.className = 'mt-0.5 text-aurora';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = icon;
    const label = document.createElement('span');
    label.textContent = item;
    li.append(mark, label);
    return li;
  }));
}

function renderReviews(content) {
  const list = $('house-reviews');
  if (!list) return;
  const month = value => new Intl.DateTimeFormat(content.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}-01T12:00:00Z`));
  list.replaceChildren(...reviews.map(review => {
    const card = document.createElement('figure');
    card.className = 'flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-6';
    const top = document.createElement('div');
    top.className = 'flex items-center justify-between gap-3';
    const score = document.createElement('span');
    score.className = 'rounded-lg bg-aurora/15 border border-aurora/40 px-2.5 py-1 text-sm font-bold text-aurora';
    score.textContent = '10/10';
    const stars = document.createElement('span');
    stars.className = 'text-amber-300 tracking-widest text-sm';
    stars.setAttribute('aria-hidden', 'true');
    stars.textContent = '★★★★★';
    top.append(stars, score);
    const quote = document.createElement('blockquote');
    quote.className = 'mt-4 text-sm leading-relaxed text-slate-100';
    const translation = review.lang === language ? '' : reviewTranslations[language]?.[review.name];
    quote.textContent = `“${translation || review.text}”`;
    if (review.lang !== language) quote.lang = translation ? language : review.lang;
    card.append(top, quote);
    if (translation) {
      const original = document.createElement('p');
      original.className = 'mt-3 text-xs italic leading-relaxed text-slate-500';
      original.lang = review.lang;
      original.textContent = `${content.original}: “${review.text}”`;
      card.append(original);
    }
    const caption = document.createElement('figcaption');
    caption.className = 'mt-auto pt-5 text-xs text-slate-400';
    caption.textContent = `${review.name} · ${content.countries[review.country]} · ${month(review.date)}`;
    card.append(caption);
    return card;
  }));
}

function render(next) {
  language = t[next] ? next : 'en';
  const content = t[language];
  document.querySelectorAll('[data-hx]').forEach(node => {
    const value = content[node.dataset.hx];
    if (typeof value === 'string') node.textContent = value.replace('{n}', photos.length);
  });
  renderGallery(content);
  renderList('house-perks', content.perks, '✓');
  renderList('house-amenities', content.amenities, '•');
  renderReviews(content);
  $('lightbox-close')?.setAttribute('aria-label', content.close);
  $('lightbox-prev')?.setAttribute('aria-label', content.previous);
  $('lightbox-next')?.setAttribute('aria-label', content.next);
  if ($('house-lightbox')?.open) showPhoto();
}

$('gallery-all')?.addEventListener('click', event => {
  document.querySelectorAll('#house-gallery .max-md\\:hidden').forEach(node => node.classList.remove('max-md:hidden'));
  event.currentTarget.remove();
});
$('lightbox-close')?.addEventListener('click', () => $('house-lightbox').close());
$('lightbox-prev')?.addEventListener('click', () => step(-1));
$('lightbox-next')?.addEventListener('click', () => step(1));
$('house-lightbox')?.addEventListener('click', event => { if (event.target === $('house-lightbox')) $('house-lightbox').close(); });
document.addEventListener('keydown', event => {
  if (!$('house-lightbox')?.open) return;
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
});
document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link => { link.href = WHATSAPP; });
document.addEventListener('boreal:language', event => render(event.detail));
render(document.documentElement.lang.split('-')[0]);
