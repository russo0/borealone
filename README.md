# borealone.com

Site da Boreal One AB: The Yellow Aurora House, caçadas privadas à Aurora e Boreal One Media. Páginas estáticas publicadas pelo GitHub Pages, mais um Cloudflare Worker em `booking-api/` para os formulários e calendários.

## CSS

As páginas usam o arquivo compilado `assets/site.css` (Tailwind). Depois de mudar classes em qualquer página:

```sh
npm install        # só na primeira vez
npm run build:css
```

## Calendários e formulários

- Tours: [booking-api/TOURS.md](booking-api/TOURS.md)
- Casa: [booking-api/CASA.md](booking-api/CASA.md)
- Detalhes técnicos: [booking-api/README.md](booking-api/README.md)

## Fotos

Fotos novas vão em `images/house`, `images/aurora` ou `images/nights`, em WebP, com duas larguras: `nome.webp` (até 1920 px) e `nome-800.webp`.
