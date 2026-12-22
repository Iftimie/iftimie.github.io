'use strict';

(() => {
  const kind = new URLSearchParams(location.search).get('embed');
  if (!['accuracy', 'guide', 'stock'].includes(kind)) return;
  document.documentElement.dataset.portfolioEmbed = kind;
  window.addEventListener('load', () => window.dispatchEvent(new Event('resize')));
})();
