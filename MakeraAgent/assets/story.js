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
  configureViewport();
  bindNavigation();
  buildContents();
  bindImageViewer();
  await deck.initialize();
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

function updateSlide(current, previous) {
  previous?.querySelectorAll('video').forEach(video => video.pause());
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
  document.title = `${current.dataset.title} · MakeraAgent`;
  document.documentElement.dataset.currentSlide = current.id;
}

async function loadBenchmark() {
  const response = await fetch('evidence/benchmark-data.json');
  if (!response.ok) throw Error(`Benchmark data: ${response.status}`);
  const data = await response.json();
  renderCaseWall(data.campaigns.strategies.rows);
  renderFirstBenchmark(data.campaigns.first.rows);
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

function renderFirstBenchmark(rows) {
  for (const row of rows.slice(0, 6)) {
    const item = document.createElement('div'); item.className = 'trial-preview';
    const name = document.createElement('strong'); name.textContent = row.case.replace(/^\d+-/, '').replaceAll('-', ' ');
    const detail = document.createElement('span'); detail.textContent = `${row.operations ?? '—'} ops · ${row.status?.replaceAll('_', ' ') ?? 'unrecorded'}`;
    item.append(name, detail); $('first-benchmark-preview').append(item);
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
  note.textContent = '10 December campaign. Each strategy has 28 trials; 24–26 have stock measurements. These medians summarize the measured cases, not quality approvals or a controlled physical machining test.';
  root.append(note);
}

main().catch(error => {
  console.error(error); document.documentElement.dataset.storyError = String(error);
  const message = document.createElement('div'); message.className = 'noscript';
  message.textContent = 'The presentation could not start. Please reload, or open the demos from evidence/index.html.';
  document.body.append(message);
});
