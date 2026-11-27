// Main application router and interactive controller for PriceLedger.
// First load pulls only deals, verdict math, filters, and ledger renderer;
// detail audits, cross-store matrix, and budget/calculator dock load via import().

import { AUDIT_UPDATED_UTC, DEALS } from './deals.js';
import { summarizeLedger } from './verdict.js';
import { DEFAULT_FILTERS, filterDeals, parseHashQuery, sortDeals } from './filters.js';
import { renderHomeView, renderMasthead } from './render.js';

const STORAGE_KEY = 'priceledger_shortlist_v2';
const mastheadEl = document.getElementById('masthead');
const appEl = document.getElementById('app');

const stats = summarizeLedger(DEALS);
let filters = { ...DEFAULT_FILTERS };
let shortlistIds = loadShortlist();
let showTools = false;
let budgetCap = 600;
let calcInput = { sale: 200, list: 400, street: 299 };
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
    // Ignore storage errors in sandboxed frames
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
    showTools,
    updatedUtc: AUDIT_UPDATED_UTC,
  });
}

async function renderCurrentHomeList() {
  let toolsHtml = '';
  if (showTools) {
    const { renderToolsDock } = await import('./tools-panel.js');
    toolsHtml = renderToolsDock({ deals: DEALS, shortlistIds, budgetCap, calcInput });
  }
  const visibleDeals = sortDeals(filterDeals(DEALS, filters), filters.sort);
  appEl.innerHTML = renderHomeView({
    allDeals: DEALS,
    visibleDeals,
    filters,
    stats,
    shortlistIds,
    showTools,
    toolsHtml,
  });
  bindHomeControls();
}

function bindHomeControls() {
  const searchInput = document.getElementById('deal-search');
  const storeSelect = document.getElementById('store-filter');
  const maxSelect = document.getElementById('max-price-filter');
  const sortSelect = document.getElementById('sort-select');

  if (searchInput) {
    searchInput.addEventListener('input', async (e) => {
      const pos = e.target.selectionStart;
      filters.q = e.target.value;
      await renderCurrentHomeList();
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

  if (maxSelect) {
    maxSelect.addEventListener('change', (e) => {
      filters.maxPrice = Number(e.target.value) || 0;
      renderCurrentHomeList();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      filters.sort = e.target.value;
      renderCurrentHomeList();
    });
  }

  const calcSale = document.getElementById('calc-sale');
  const calcList = document.getElementById('calc-list');
  const calcStreet = document.getElementById('calc-street');
  if (calcSale && calcList && calcStreet) {
    const updateCalc = async (activeId) => {
      calcInput = {
        sale: Number(calcSale.value) || 0,
        list: Number(calcList.value) || 0,
        street: Number(calcStreet.value) || 0,
      };
      const dock = document.getElementById('tools-dock');
      if (dock) {
        const { renderToolsDock } = await import('./tools-panel.js');
        dock.innerHTML = renderToolsDock({ deals: DEALS, shortlistIds, budgetCap, calcInput });
        bindHomeControls();
        const focused = document.getElementById(activeId);
        if (focused) focused.focus();
      }
    };
    calcSale.addEventListener('input', () => updateCalc('calc-sale'));
    calcList.addEventListener('input', () => updateCalc('calc-list'));
    calcStreet.addEventListener('input', () => updateCalc('calc-street'));
  }
}

async function renderRoute() {
  window.__shotReady = false;
  const hash = location.hash || '#/';

  if (hash.startsWith('#/deal/')) {
    currentRoute = 'deal';
    showTools = false;
    const rawId = hash.slice('#/deal/'.length).split('?')[0];
    const deal = DEALS.find((d) => d.id === decodeURIComponent(rawId));
    document.title = deal ? `${deal.title} — Price Audit | PriceLedger` : 'Deal Not Found | PriceLedger';
    renderHeader();
    const { renderDealAuditView } = await import('./audit-view.js');
    appEl.innerHTML = renderDealAuditView(deal, DEALS, shortlistIds);
  } else if (hash.startsWith('#/compare')) {
    currentRoute = 'compare';
    showTools = false;
    document.title = 'Compare Stores — Black Friday 2026 | PriceLedger';
    renderHeader();
    const { renderCompareBoardView } = await import('./compare-view.js');
    appEl.innerHTML = renderCompareBoardView(DEALS, shortlistIds);
  } else if (hash.startsWith('#/methodology')) {
    currentRoute = 'methodology';
    showTools = false;
    document.title = 'Audit Rubric & Methodology | PriceLedger';
    renderHeader();
    const { renderMethodologyView } = await import('./audit-view.js');
    appEl.innerHTML = renderMethodologyView(stats);
  } else {
    currentRoute = 'home';
    document.title = 'PriceLedger — Black Friday 2026 Verified Deal Audit';
    const parsed = parseHashQuery(hash);
    filters = parsed.filters;
    showTools = parsed.showTools;
    if (showTools && shortlistIds.size === 0) {
      shortlistIds.add('airpods-pro-3');
      shortlistIds.add('sony-wh1000xm5');
      shortlistIds.add('beats-studio-pro');
    }
    renderHeader();
    await renderCurrentHomeList();
  }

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
    if (currentRoute !== 'home') {
      currentRoute = 'home';
      renderHeader();
    }
    await renderCurrentHomeList();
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
    if (currentRoute === 'home') await renderCurrentHomeList();
    else await renderRoute();
  } else if (action === 'toggle-tools') {
    showTools = !showTools;
    if (currentRoute !== 'home') {
      location.hash = showTools ? '#/?tools=open' : '#/';
      return;
    }
    renderHeader();
    await renderCurrentHomeList();
  } else if (action === 'toggle-hide-fake') {
    filters.integrity = filters.integrity === 'verified' ? 'all' : 'verified';
    await renderCurrentHomeList();
  } else if (action === 'set-cap') {
    budgetCap = Number(actionEl.getAttribute('data-value')) || 600;
    await renderCurrentHomeList();
  } else if (action === 'reset-filters') {
    filters = { ...DEFAULT_FILTERS };
    if (location.hash.includes('?')) {
      history.replaceState(null, '', showTools ? '#/?tools=open' : '#/');
    }
    await renderCurrentHomeList();
  }
});

window.addEventListener('hashchange', () => {
  renderRoute();
});

renderRoute();
