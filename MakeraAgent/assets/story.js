"use strict";

const slides = Array.from(document.querySelectorAll('.slides > section'));
const $ = id => document.getElementById(id);
let deck;

async function main() {
  deck = new Reveal({
    width: 1440, height: 900, margin: 0, center: false, controls: false,
    progress: false, hash: true, hashOneBasedIndex: true, respondToHashChanges: true,
    transition: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : 'fade',
    transitionSpeed: 'fast', backgroundTransition: 'none', viewDistance: 1,
    autoPlayMedia: false, preloadIframes: false, touch: true, help: false, scrollActivationWidth: 0,
    keyboard: {27: null}, embedded: false, hideInactiveCursor: false
  });
  bindNavigation();
  buildContents();
  bindImageViewer();
  bindInlineDemos();
  bindCutSequence();
  bindMediaDialog();
  await deck.initialize();
  configureViewport();
  deck.on('slidechanged', event => updateSlide(event.currentSlide, event.previousSlide));
  updateSlide(deck.getCurrentSlide());
  window.addEventListener('resize', configureViewport);
  loadBenchmark().catch(error => {
    console.warn('Benchmark preview unavailable', error);
    $('case-wall').textContent = '28 benchmark parts · simple shapes, complex features, multiple setups and PCBs.';
    $('strategy-chart').textContent = 'Explore the complete strategy results using the benchmark archive link.';
  });
  document.documentElement.dataset.storyReady = 'true';
}

function configureViewport() {
  const narrow = innerWidth <= 800;
  deck.configure({width: narrow ? innerWidth : 1440, height: narrow ? innerHeight : 900,
    minScale: narrow ? 1 : .2, maxScale: narrow ? 1 : 1.5, margin: 0});
}

function bindNavigation() {
  $('previous-slide').addEventListener('click', () => deck.prev());
  $('next-slide').addEventListener('click', () => deck.next());
  $('start-story').addEventListener('click', () => deck.next());
  $('restart-story').addEventListener('click', () => deck.slide(0));
  $('open-contents').addEventListener('click', () => $('contents-dialog').showModal());
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  }
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]')) event.stopPropagation();
  }, true);
}

function buildContents() {
  slides.forEach((slide, index) => {
    const item = document.createElement('button');
    const number = document.createElement('span');
    number.className = 'toc-number'; number.textContent = String(index + 1).padStart(2, '0');
    const label = document.createElement('span'); label.textContent = slide.dataset.title;
    item.append(number, label); item.dataset.slide = index;
    item.addEventListener('click', () => { $('contents-dialog').close(); deck.slide(index); });
    $('contents-list').append(item);
    const segment = document.createElement('button');
    segment.setAttribute('aria-label', `Slide ${index + 1}: ${slide.dataset.title}`);
    segment.addEventListener('click', () => deck.slide(index));
    $('progress-track').append(segment);
  });
}

function bindImageViewer() {
  for (const element of document.querySelectorAll('img[data-zoom], [data-image]')) {
    if (element.tagName === 'IMG') {
      element.tabIndex = 0;
      element.setAttribute('role', 'button');
      element.setAttribute('aria-label', `Enlarge image: ${element.alt}`);
      element.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openImage(element); }
      });
    }
    element.addEventListener('click', () => openImage(element));
  }
}

function openImage(element) {
  const image = $('enlarged-image');
  image.src = element.dataset.image || element.currentSrc || element.dataset.src;
  image.alt = element.alt || element.dataset.caption || '';
  $('enlarged-caption').textContent = element.dataset.caption || element.closest('figure')?.querySelector('figcaption')?.textContent || element.alt;
  $('image-dialog').showModal();
}

function bindInlineDemos() {
  const dialog = $('demo-dialog');
  let expanded;
  dialog.addEventListener('close', () => {
    if (!expanded) return;
    expanded.marker.replaceWith(expanded.container);
    expanded = null;
  });
  for (const container of document.querySelectorAll('.inline-demo')) {
    const frame = container.querySelector('iframe');
    frame.addEventListener('load', () => {
      if (frame.getAttribute('src') === frame.dataset.inlineSrc) {
        container.classList.add('is-loaded');
        container.dataset.demoLoaded = 'true';
      }
    });
    container.querySelector('[data-expand-demo]').addEventListener('click', () => {
      if (dialog.open) { dialog.close(); return; }
      const marker = document.createComment('Inline viewer position');
      container.before(marker);
      expanded = {container, marker};
      $('expanded-demo').append(container);
      $('demo-title').textContent = frame.title;
      dialog.showModal();
    });
  }
}

function bindCutSequence() {
  const selections = [
    {index:427, volume:1.04177, caption:'Approaching the local peak.'},
    {index:437, volume:3.009043, caption:'The cutter has moved deeper; removal is increasing.'},
    {index:440, volume:6.217915, caption:'A larger amount removed over the same 1 mm of travel.'},
    {index:463, volume:2.656552, caption:'Farther along the curve, the amount changes again.'},
    {index:486, volume:4.297378, caption:'Another local increase farther along the path.'}
  ];
  let selected = 0;
  selections.forEach((selection, index) => {
    const button = document.createElement('button');
    button.textContent = String(index + 1);
    button.setAttribute('aria-label', `Show cutter selection ${selection.index}`);
    button.setAttribute('aria-current', String(index === selected));
    button.addEventListener('click', () => show(index));
    $('cut-sequence-steps').append(button);
  });
  $('previous-cut').disabled = true;
  $('previous-cut').addEventListener('click', () => show(Math.max(0, selected - 1)));
  $('next-cut').addEventListener('click', () => show(Math.min(selections.length - 1, selected + 1)));

  function show(index) {
    selected = index;
    const selection = selections[index], image = $('cut-sequence-image');
    image.src = `assets/images/cut-entry-${selection.index}.png`;
    image.removeAttribute('data-src');
    image.alt = `Recorded cutter selection ${selection.index}. ${selection.caption}`;
    image.setAttribute('aria-label', `Enlarge image: ${image.alt}`);
    image.dataset.caption = `Selection ${selection.index} · ${selection.volume.toFixed(2)} mm³ removed over 1 mm of travel. ${selection.caption}`;
    $('cut-volume').textContent = `${selection.volume.toFixed(2)} mm³`;
    $('cut-selection-caption').textContent = `Selection ${selection.index} · ${selection.caption}`;
    $('cut-open-viewer').href = `demos/removal/stock-diff.html#basis=1&index=${selection.index}`;
    $('previous-cut').disabled = selected === 0;
    $('next-cut').disabled = selected === selections.length - 1;
    Array.from($('cut-sequence-steps').children).forEach((button, position) => button.setAttribute('aria-current', String(position === selected)));
  }
}

function bindMediaDialog() {
  const dialog = $('media-dialog'), video = $('dialog-video');
  document.querySelectorAll('[data-open-media]').forEach(button => button.addEventListener('click', () => {
    $('media-title').textContent = button.dataset.mediaTitle;
    video.poster = button.dataset.mediaPoster;
    video.src = button.dataset.openMedia;
    dialog.showModal();
  }));
  dialog.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });
}

function updateSlide(current, previous) {
  previous?.querySelectorAll('video').forEach(video => video.pause());
  previous?.querySelectorAll('iframe[data-inline-src]').forEach(frame => {
    frame.removeAttribute('src');
    frame.closest('.inline-demo').classList.remove('is-loaded');
    frame.closest('.inline-demo').dataset.demoLoaded = 'false';
  });
  if (previous) previous.scrollTop = 0;
  const index = slides.indexOf(current);
  document.body.dataset.tone = current.classList.contains('dark') ? 'dark' : 'light';
  $('current-chapter').textContent = current.dataset.chapter;
  $('slide-count').textContent = `${String(index + 1).padStart(2, '0')} / ${slides.length}`;
  $('previous-slide').disabled = index === 0;
  $('next-slide').disabled = index === slides.length - 1;
  for (const root of [$('contents-list'), $('progress-track')]) {
    Array.from(root.children).forEach((item, position) => item.setAttribute('aria-current', String(position === index)));
  }
  current.querySelectorAll('source[data-src]').forEach(source => {
    source.src = source.dataset.src; source.removeAttribute('data-src'); source.parentElement.load();
  });
  current.querySelectorAll('iframe[data-inline-src]').forEach(frame => {
    if (!frame.getAttribute('src')) frame.src = frame.dataset.inlineSrc;
  });
  document.title = `${current.dataset.title} · MakeraAgent`;
  document.documentElement.dataset.currentSlide = current.id;
}

async function loadBenchmark() {
  const data = window.MAKERA_BENCHMARK_DATA;
  if (!data) throw Error('The bundled benchmark data did not load.');
  renderCaseWall(data.campaigns.strategies.rows);
  renderStrategies(data.strategies);
}

function renderCaseWall(rows) {
  for (const name of [...new Set(rows.map(row => row.case))]) {
    const item = document.createElement('div'); item.className = 'case-name';
    const number = document.createElement('span'); number.className = 'case-number'; number.textContent = name.split('-')[0];
    const label = document.createElement('span'); label.textContent = name.replace(/^\d+-/, '').replaceAll('-', ' ');
    item.append(number, label); $('case-wall').append(item);
  }
}

function renderStrategies(strategies) {
  const root = $('strategy-chart');
  const heading = document.createElement('p'); heading.className = 'chart-context'; heading.textContent = 'Median simulated volume overlap'; root.append(heading);
  for (const strategy of strategies) {
    const row = document.createElement('div'); row.className = 'strategy-row';
    const header = document.createElement('div'); header.className = 'strategy-row-head';
    const name = document.createElement('span'); name.textContent = `S${strategy.id} · ${strategy.name}`;
    const value = document.createElement('strong'); value.textContent = `${strategy.median_iou_pct.toFixed(2)}%`;
    header.append(name, value);
    const track = document.createElement('div'); track.className = 'bar-track';
    const fill = document.createElement('span'); fill.style.width = `${strategy.median_iou_pct}%`; track.append(fill);
    row.append(header, track); root.append(row);
  }
  const note = document.createElement('p'); note.className = 'fine';
  note.textContent = '10 December experiments. Each strategy has 28 trials; 24–26 have stock measurements. These medians summarize the measured cases, not quality approvals or a controlled physical machining test.';
  root.append(note);
}

main().catch(error => {
  console.error(error); document.documentElement.dataset.storyError = String(error);
  const message = document.createElement('div'); message.className = 'noscript';
  message.textContent = 'The presentation could not start. Please reload, or open the demos from evidence/index.html.';
  document.body.append(message);
});
