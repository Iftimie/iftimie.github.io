'use strict';

const $ = id => document.getElementById(id);
let data, campaign = 'strategies', filtered = [];

async function main() {
  const response = await fetch('benchmark-data.json');
  if (!response.ok) throw Error(`Outcome data could not load (${response.status})`);
  data = await response.json();
  document.querySelectorAll('[data-campaign]').forEach(button => button.addEventListener('click', () => selectCampaign(button.dataset.campaign)));
  for (const id of ['case-filter', 'strategy-filter', 'review-filter', 'sort']) $(id).addEventListener('change', renderRows);
  $('download-csv').addEventListener('click', downloadCSV);
  window.addEventListener('hashchange', () => selectCampaign(location.hash.slice(1), false));
  selectCampaign(location.hash.slice(1) || 'strategies', false);
  document.documentElement.dataset.benchmarkReady = 'true';
}

function selectCampaign(name, updateHash = true) {
  campaign = Object.hasOwn(data.campaigns, name) ? name : 'strategies';
  if (updateHash) history.replaceState(null, '', '#' + campaign);
  document.querySelectorAll('[data-campaign]').forEach(button => button.setAttribute('aria-current', String(button.dataset.campaign === campaign)));
  const rows = data.campaigns[campaign].rows;
  fillOptions('case-filter', [...new Set(rows.map(row => row.case))].sort(), 'All parts');
  fillOptions('strategy-filter', [...new Set(rows.map(row => row.strategy_id).filter(value => value !== null))].sort(), 'All strategies');
  fillOptions('review-filter', [...new Set(rows.map(row => row.review).filter(Boolean))].sort(), 'All review states');
  $('strategy-filter').disabled = campaign === 'first';
  renderSummary(rows);
  renderRows();
}

function fillOptions(id, values, placeholder) {
  $(id).replaceChildren(new Option(placeholder, ''));
  values.forEach(value => $(id).append(new Option(typeof value === 'number' ? 'S' + value : value.replaceAll('_', ' '), value)));
}

function renderSummary(rows) {
  const root = $('campaign-summary'); root.replaceChildren();
  const title = document.createElement('h2'); title.textContent = campaign === 'first' ? 'The first campaign' : 'Five strategies, the same parts'; root.append(title);
  const facts = document.createElement('div'); facts.className = 'summary-facts';
  for (const [value, label] of [[rows.length, 'recorded trials'], [new Set(rows.map(row => row.case)).size, 'distinct parts'], [rows.filter(row => row.stock_iou_pct !== null).length, 'stock-overlap measurements']]) {
    const item = document.createElement('div'), number = document.createElement('strong'), caption = document.createElement('span');
    number.textContent = value; caption.textContent = label; item.append(number, caption); facts.append(item);
  }
  root.append(facts);
}

function renderRows() {
  filtered = data.campaigns[campaign].rows.filter(row => (!$('case-filter').value || row.case === $('case-filter').value)
    && (!$('strategy-filter').value || row.strategy_id === Number($('strategy-filter').value))
    && (!$('review-filter').value || row.review === $('review-filter').value));
  const key = $('sort').value;
  filtered.sort((a, b) => key === 'case' ? a.case.localeCompare(b.case) || (a.strategy_id || 0) - (b.strategy_id || 0)
    : key === 'iou' ? (b.stock_iou_pct ?? -Infinity) - (a.stock_iou_pct ?? -Infinity)
    : key === 'length' ? (a.length_mm ?? Infinity) - (b.length_mm ?? Infinity)
    : (a.seconds ?? Infinity) - (b.seconds ?? Infinity));
  const body = $('results-body'); body.replaceChildren();
  for (const row of filtered) {
    const tr = document.createElement('tr');
    const values = [row.case.replaceAll('-', ' '), row.strategy_id ? `S${row.strategy_id} · ${row.strategy_name}` : 'Original campaign',
      numeric(row.seconds === null ? null : row.seconds / 60, 1), numeric(row.operations, 0), numeric(row.length_mm === null ? null : row.length_mm / 1000, 2),
      numeric(row.reference_length_mm === null ? null : row.reference_length_mm / 1000, 2), numeric(row.length_vs_reference, 2, '×'), numeric(row.stock_iou_pct, 2),
      numeric(row.stock_excess_mm3, 1), numeric(row.stock_overcut_mm3, 1), (row.review || 'unrecorded').replaceAll('_', ' '), (row.status || 'unrecorded').replaceAll('_', ' ')];
    for (const value of values) { const cell = document.createElement('td'); cell.textContent = value; if (value === '—') cell.className = 'empty'; tr.append(cell); }
    body.append(tr);
  }
  $('row-count').textContent = `${filtered.length} of ${data.campaigns[campaign].rows.length} recorded trials shown.`;
}

function numeric(value, digits, suffix = '') {
  return value === null || value === undefined || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('en-US', {maximumFractionDigits: digits}).format(value) + suffix;
}

function downloadCSV() {
  const columns = ['case', 'strategy_id', 'strategy_name', 'seconds', 'operations', 'length_mm', 'reference_operations', 'reference_length_mm', 'length_vs_reference', 'stock_iou_pct', 'stock_excess_mm3', 'stock_overcut_mm3', 'review', 'status'];
  const quote = value => '"' + String(value ?? '').replaceAll('"', '""') + '"';
  const text = [columns.join(','), ...filtered.map(row => columns.map(key => quote(row[key])).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([text], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a'); link.href = url; link.download = `makera-${campaign}-outcomes.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

main().catch(error => { console.error(error); $('error').hidden = false; $('error').textContent = error.message; });
