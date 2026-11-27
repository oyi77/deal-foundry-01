// DealFoundry: the deal finder itself. Loads the checked deals from deals.js, then wires search, category, store,
// discount-signal and sort controls over them. No network: everything shown comes from deals.js and this file.

import { deals } from './deals.js';

const $ = (id) => document.getElementById(id);

// The honest signal per deal, straight from what the source showed: both prices and a cut, or a sale price alone,
// or a from-price range. Never invents a low the source did not show.
export function signalFor(d) {
  if (d.id === 'walmart-tv-deals') return { key: 'range', label: 'Range start', note: 'from-price, no single product' };
  if (d.usual == null) return { key: 'sale', label: 'Sale price shown', note: 'no usual price to anchor a cut' };
  const cut = Math.round((1 - d.price / d.usual) * 100);
  if (cut >= 40) return { key: 'big', label: 'Big cut verified', note: cut + '% off the stated usual price' };
  if (cut >= 20) return { key: 'cut', label: 'Cut verified', note: cut + '% off the stated usual price' };
  return { key: 'small', label: 'Small cut', note: cut + '% off the stated usual price' };
}

const RANK = { big: 3, cut: 2, small: 1, sale: 0, range: -1 };
const cutOf = (d) => (d.usual ? 1 - d.price / d.usual : -1);

export function selectDeals(all, { q = '', category = '', store = '', alertedOnly = false, sort = 'default' } = {}) {
  const needle = q.trim().toLowerCase();
  const picked = all.filter((d) => {
    if (category && d.category !== category) return false;
    if (store && d.store !== store) return false;
    if (alertedOnly && RANK[signalFor(d).key] < 2) return false;
    if (needle && !(d.title + ' ' + d.store + ' ' + d.category).toLowerCase().includes(needle)) return false;
    return true;
  });
  const by = {
    default: (a, b) => RANK[signalFor(b).key] - RANK[signalFor(a).key] || cutOf(b) - cutOf(a) || a.price - b.price,
    cut: (a, b) => cutOf(b) - cutOf(a) || a.price - b.price,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    store: (a, b) => a.store.localeCompare(b.store) || a.title.localeCompare(b.title),
    title: (a, b) => a.title.localeCompare(b.title),
  };
  return picked.slice().sort(by[sort] ?? by.default);
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const usd = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
const when = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const cut = (d) => (d.usual ? Math.round((1 - d.price / d.usual) * 100) : null);

function card(d) {
  const s = signalFor(d);
  const c = cut(d);
  return '<li class="deal" data-signal="' + s.key + '">' +
    '<div class="deal-main">' +
      '<a class="title" href="' + esc(d.url) + '" rel="noopener">' + esc(d.title) + '</a>' +
      '<p class="meta"><span class="store">' + esc(d.store) + '</span><span class="dot">·</span>' + esc(d.category) + '</p>' +
      '<p class="prices"><strong>' + usd(d.price) + '</strong>' +
        (d.usual ? ' <s>' + usd(d.usual) + '</s> <span class="off">' + c + '% off</span>' : ' <span class="off quiet">usual price not listed</span>') +
      '</p>' +
      '<p class="checked">Checked ' + esc(when(d.checked)) + ' · read in: ' + esc(d.source) + '</p>' +
    '</div>' +
    '<div class="deal-side">' +
      '<span class="signal s-' + s.key + '">' + esc(s.label) + '</span>' +
      '<span class="signal-note">' + esc(s.note) + '</span>' +
      '<a class="go" href="' + esc(d.url) + '" rel="noopener">Open at ' + esc(d.store) + ' →</a>' +
    '</div>' +
  '</li>';
}

function fillSelect(el, values, allLabel) {
  if (allLabel && !el.querySelector('option[value=""]')) {
    const o = document.createElement('option');
    o.value = '';
    o.textContent = allLabel;
    el.appendChild(o);
  }
  for (const v of values.slice().sort()) {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = v;
    el.appendChild(o);
  }
}

function render() {
  const opts = {
    q: $('q').value,
    category: $('cat').value,
    store: $('store').value,
    alertedOnly: $('alerted-only').checked,
    sort: $('sort').value,
  };
  const shown = selectDeals(deals, opts);
  $('deals').innerHTML = shown.map(card).join('');
  $('empty').hidden = shown.length > 0;
  const big = shown.filter((d) => RANK[signalFor(d).key] >= 2).length;
  $('status').textContent = shown.length + ' of ' + deals.length + ' deals shown · ' + big + ' with a verified cut · ' + new Set(shown.map((d) => d.store)).size + ' stores';
  window.__shotReady = true;
}

fillSelect($('cat'), [...new Set(deals.map((d) => d.category))], 'All categories');
fillSelect($('store'), [...new Set(deals.map((d) => d.store))], 'All stores');
$('controls').addEventListener('input', render);
$('controls').addEventListener('change', render);
window.__shotReady = false;
render();
