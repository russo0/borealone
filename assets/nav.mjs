// Shared site menu. Each page keeps its own language buttons and translations;
// this module follows <html lang> so the menu always matches the page language.
const labels = {
  en: { house: 'The Yellow Aurora House', chase: 'Aurora Chasing', photo: 'Aurora Photography', local: 'Things to do', media: 'Real estate photos', menu: 'Menu' },
  sv: { house: 'The Yellow Aurora House', chase: 'Norrskensturer', photo: 'Norrskensfoto', local: 'Att göra', media: 'Fastighetsfoto', menu: 'Meny' },
  pt: { house: 'The Yellow Aurora House', chase: 'Caçada à Aurora', photo: 'Fotografia de Aurora', local: 'O que fazer', media: 'Fotos de imóveis', menu: 'Menu' },
  de: { house: 'The Yellow Aurora House', chase: 'Polarlichttouren', photo: 'Polarlichtfotografie', local: 'Aktivitäten', media: 'Immobilienfotos', menu: 'Menü' }
};

function apply() {
  const language = document.documentElement.lang.split('-')[0];
  const text = labels[language] || labels.en;
  document.querySelectorAll('[data-nav]').forEach(node => { node.textContent = text[node.dataset.nav]; });
}

const path = location.pathname;
document.querySelectorAll('[data-nav-path]').forEach(link => {
  if (path.startsWith(link.dataset.navPath)) {
    link.setAttribute('aria-current', 'page');
    link.classList.add('text-aurora');
    link.classList.remove('text-gray-300');
  }
});
new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
apply();
