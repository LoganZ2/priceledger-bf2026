// Main application router and interactive controller for PriceLedger.
// First load pulls only deals, verdict math, filters, and list renderer;
// detail audit pages and the shortlist budget drawer load on demand via import().

import { AUDIT_UPDATED_UTC, DEALS } from './deals.js';
import { summarizeLedger } from './verdict.js';
import { DEFAULT_FILTERS, filterDeals, parseHashQuery, sortDeals } from './filters.js';
import { renderHomeView, renderMasthead } from './render.js';

const STORAGE_KEY = 'priceledger_shortlist_v1';
const mastheadEl = document.getElementById('masthead');
const appEl = document.getElementById('app');
const drawerEl = document.getElementById('shortlist-drawer');

const stats = summarizeLedger(DEALS);
let filters = { ...DEFAULT_FILTERS };
let shortlistIds = loadShortlist();
let drawerOpen = false;
let currentRoute = 'home';

function loadShortlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const validIds = new Set(DEALS.map((d) => d.id));
    return new Set(parsed.filter((id) => validIds.has(id)));
  } catch {
    return new Set();
  }
}

function saveShortlist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...shortlistIds]));
  } catch {
    // Ignore storage errors in private/sandboxed browsing contexts
  }
}

function computeShortlistTotal() {
  let sum = 0;
  for (const deal of DEALS) {
    if (shortlistIds.has(deal.id)) sum += deal.price;
  }
  return sum;
}

function renderHeader() {
  mastheadEl.innerHTML = renderMasthead({
    route: currentRoute,
    stats,
    shortlistIds,
    shortlistTotal: computeShortlistTotal(),
    updatedUtc: AUDIT_UPDATED_UTC,
  });
}

async function syncDrawer() {
  if (!drawerOpen) {
    drawerEl.hidden = true;
    drawerEl.innerHTML = '';
    return;
  }
  const { renderShortlistDrawer } = await import('./shortlist-drawer.js');
  drawerEl.innerHTML = renderShortlistDrawer(DEALS, shortlistIds);
  drawerEl.hidden = false;
}

function renderCurrentHomeList() {
  const visibleDeals = sortDeals(filterDeals(DEALS, filters), filters.sort);
  appEl.innerHTML = renderHomeView({
    allDeals: DEALS,
    visibleDeals,
    filters,
    stats,
    shortlistIds,
  });
  bindHomeControls();
}

function bindHomeControls() {
  const searchInput = document.getElementById('deal-search');
  const storeSelect = document.getElementById('store-filter');
  const sortSelect = document.getElementById('sort-select');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      filters.q = e.target.value;
      renderCurrentHomeList();
      const refreshed = document.getElementById('deal-search');
      if (refreshed) {
        refreshed.focus();
        if (typeof pos === 'number') refreshed.setSelectionRange(pos, pos);
      }
    });
  }

  if (storeSelect) {
    storeSelect.addEventListener('change', (e) => {
      filters.store = e.target.value;
      renderCurrentHomeList();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      filters.sort = e.target.value;
      renderCurrentHomeList();
    });
  }
}

async function renderRoute() {
  window.__shotReady = false;
  const hash = location.hash || '#/';

  if (hash.startsWith('#/deal/')) {
    currentRoute = 'deal';
    drawerOpen = false;
    const rawId = hash.slice('#/deal/'.length).split('?')[0];
    const dealId = decodeURIComponent(rawId);
    const deal = DEALS.find((d) => d.id === dealId);
    document.title = deal ? `${deal.title} — Price Audit | PriceLedger` : 'Deal Not Found | PriceLedger';
    renderHeader();
    const { renderDealAuditView } = await import('./audit-view.js');
    appEl.innerHTML = renderDealAuditView(deal, DEALS, shortlistIds);
  } else if (hash.startsWith('#/compare')) {
    currentRoute = 'compare';
    drawerOpen = false;
    document.title = 'Compare Stores — Black Friday 2026 | PriceLedger';
    renderHeader();
    const { renderCompareBoardView } = await import('./compare-view.js');
    appEl.innerHTML = renderCompareBoardView(DEALS, shortlistIds);
  } else if (hash.startsWith('#/methodology')) {
    currentRoute = 'methodology';
    drawerOpen = false;
    document.title = 'Audit Rubric & Methodology | PriceLedger';
    renderHeader();
    const { renderMethodologyView } = await import('./audit-view.js');
    appEl.innerHTML = renderMethodologyView(stats);
  } else {
    currentRoute = 'home';
    document.title = 'PriceLedger — Black Friday 2026 Verified Deal Audit';
    const parsed = parseHashQuery(hash);
    filters = parsed.filters;
    if (parsed.openShortlist) {
      if (shortlistIds.size === 0) {
        shortlistIds.add('airpods-pro-3');
        shortlistIds.add('sony-wh1000xm5');
        shortlistIds.add('beats-studio-pro');
      }
      drawerOpen = true;
    } else {
      drawerOpen = false;
    }
    renderHeader();
    renderCurrentHomeList();
  }

  await syncDrawer();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

document.addEventListener('click', async (event) => {
  const filterBtn = event.target.closest('[data-filter]');
  if (filterBtn) {
    const key = filterBtn.getAttribute('data-filter');
    const val = filterBtn.getAttribute('data-value');
    if (key === 'min') filters.min = Number(val);
    else filters[key] = val;
    renderCurrentHomeList();
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.getAttribute('data-action');

  if (action === 'toggle-shortlist') {
    const id = actionEl.getAttribute('data-id');
    if (shortlistIds.has(id)) shortlistIds.delete(id);
    else shortlistIds.add(id);
    saveShortlist();
    renderHeader();
    if (currentRoute === 'home') renderCurrentHomeList();
    else await renderRoute();
    await syncDrawer();
  } else if (action === 'open-shortlist') {
    drawerOpen = true;
    await syncDrawer();
  } else if (action === 'close-shortlist') {
    drawerOpen = false;
    await syncDrawer();
  } else if (action === 'clear-shortlist') {
    shortlistIds.clear();
    saveShortlist();
    renderHeader();
    if (currentRoute === 'home') renderCurrentHomeList();
    else await renderRoute();
    await syncDrawer();
  } else if (action === 'reset-filters') {
    filters = { ...DEFAULT_FILTERS };
    if (location.hash.includes('?')) {
      history.replaceState(null, '', '#/');
    }
    renderCurrentHomeList();
  }
});

document.addEventListener('keydown', async (event) => {
  if (event.key === 'Escape' && drawerOpen) {
    drawerOpen = false;
    await syncDrawer();
  }
});

window.addEventListener('hashchange', () => {
  renderRoute();
});

renderRoute();
