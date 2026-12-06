// Builds assets/site.css from the classes used in the pages: npm run build:css
module.exports = {
  content: ['./**/*.{html,js,mjs}', '!./booking-api/**', '!./node_modules/**'],
  theme: { extend: { colors: { arctic: '#0d1b2a', arcticDark: '#060a13', aurora: '#00f5d4' } } },
};
