// Pure HTML template renderers for PriceLedger masthead, KPI bar, filter toolbar,
// Verified Steals vs. Fake Discount Exposed spotlight, Price-Range Position Meters,
// and responsive Deal Ledger cards.

import {
  VERDICT_META,
  calcDiscountPct,
  calcPricePositions,
  calcRealDiscountPct,
  calcRealSavings,
  calcSavings,
  calcStoreSpread,
  formatMoney,
  formatUtcShort,
} from './verdict.js';
import { getCategories, getStores, hasActiveFilters } from './filters.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function categoryIcon(category) {
  const icons = {
    Audio: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 11a6 6 0 0 1 12 0v4a2 2 0 0 1-2 2h-1v-6h3M4 11v4a2 2 0 0 0 2 2h1v-6H4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'Laptops & Tech': '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="4" width="14" height="9.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M1.5 16h17" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    'TVs & Theater': '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4" width="15" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 16.5h6M10 14v2.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    'Kitchen & Home': '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8h10v6.5A2.5 2.5 0 0 1 12.5 17h-5A2.5 2.5 0 0 1 5 14.5V8Zm2-4h6M15 9.5h1.8a1.2 1.2 0 0 1 0 2.4H15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'Gaming & LEGO': '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="6" width="15" height="8.5" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.5 8.5v3.5M4.75 10.25h3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="13.5" cy="9.5" r="0.9" fill="currentColor"/><circle cx="15" cy="11.2" r="0.9" fill="currentColor"/></svg>',
    'Smart Home & Travel': '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 9.5 10 4l6.5 5.5v6.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V9.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="10" cy="12" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  };
  return icons[category] || icons['Smart Home & Travel'];
}

export function renderPriceMeter(deal) {
  const meta = VERDICT_META[deal.verdict] || VERDICT_META['strong-deal'];
  const { salePct, streetPct } = calcPricePositions(deal.price, deal.street, deal.was);
  const gapLeft = salePct;
  const gapWidth = Math.max(0, streetPct - salePct);
  const realPct = calcRealDiscountPct(deal.price, deal.street);

  return `
    <div class="meter-box" title="Sale ${formatMoney(deal.price)} vs 90-Day Street ${formatMoney(deal.street)} vs MSRP ${formatMoney(deal.was)}">
      <div class="meter-track">
        <div class="meter-msrp-tail" style="left:${streetPct}%;width:${Math.max(0, 100 - streetPct)}%"></div>
        <div class="meter-real-gap tone-fill-${meta.tone}" style="left:${gapLeft}%;width:${gapWidth}%"></div>
        <span class="meter-tick-street" style="left:${streetPct}%"></span>
        <span class="meter-dot-sale tone-dot-${meta.tone}" style="left:${salePct}%"></span>
      </div>
      <div class="meter-labels">
        <span><strong>Now ${formatMoney(deal.price)}</strong></span>
        <span>90d street ${formatMoney(deal.street)}${realPct > 0 ? ` (-${realPct}%)` : ''}</span>
        <span>MSRP ${formatMoney(deal.was)}</span>
      </div>
    </div>
  `;
}

export function renderMasthead({ route, stats, shortlistIds, shortlistTotal, showTools, updatedUtc }) {
  const nav = [
    { id: 'home', href: '#/', label: 'Deal Ledger' },
    { id: 'compare', href: '#/compare', label: `Compare (${stats.multiStoreCount})` },
    { id: 'methodology', href: '#/methodology', label: 'Audit Rubric' },
  ];

  return `
    <div class="container masthead-inner">
      <div class="brand-group">
        <a href="#/" class="brand-mark" aria-label="PriceLedger Home">
          <span class="brand-stamp" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#181614"/><path d="M5.5 6.5h13v2.2h-13zm0 4.5h9.5v2.2h-9.5zm0 4.5h6.5v2.2h-6.5z" fill="#FAF7F2"/><circle cx="17.2" cy="16.6" r="3" fill="#C83E22"/></svg>
          </span>
          <span class="brand-wordmark">
            <strong>PRICELEDGER</strong>
            <span class="brand-sub">BLACK FRIDAY 2026 AUDIT</span>
          </span>
        </a>
        <span class="live-stamp" title="Last live price verification">
          <span class="live-dot" aria-hidden="true"></span>
          Checked ${escapeHtml(formatUtcShort(updatedUtc))}
        </span>
      </div>

      <nav class="main-nav" aria-label="Primary navigation">
        ${nav
          .map(
            (item) =>
              `<a href="${item.href}" class="nav-link${route === item.id ? ' is-active' : ''}">${escapeHtml(item.label)}</a>`,
          )
          .join('')}
        <button type="button" class="shortlist-btn${showTools ? ' is-open' : ''}" data-action="toggle-tools">
          Bag &amp; Audit <span class="shortlist-count">${shortlistIds.size}</span>
          ${shortlistIds.size > 0 ? `<span class="shortlist-sum">${formatMoney(shortlistTotal)}</span>` : ''}
        </button>
      </nav>
    </div>
  `;
}

function renderVerdictBadge(verdict) {
  const meta = VERDICT_META[verdict] || VERDICT_META['strong-deal'];
  return `<span class="verdict-pill tone-${meta.tone}">${escapeHtml(meta.short)}</span>`;
}

function renderSpotlightStrip(deals, stats) {
  const steals = deals.filter((d) => d.featured).slice(0, 2);
  const trap = deals.find((d) => d.featuredTrap) || deals.find((d) => d.verdict === 'inflated-msrp');
  if (!steals.length) return '';

  const renderStealCard = (deal) => {
    const pct = calcDiscountPct(deal.price, deal.was);
    const save = Math.round(calcSavings(deal.price, deal.was));
    const storeCount = deal.offers ? deal.offers.length : 1;
    return `
      <article class="spotlight-card">
        <div class="spotlight-top">
          <span class="cat-chip">${categoryIcon(deal.category)} ${escapeHtml(deal.category)} · <strong>${escapeHtml(deal.store)}</strong></span>
          ${renderVerdictBadge(deal.verdict)}
        </div>
        <h3 class="spotlight-title">
          <a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a>
        </h3>
        <div class="price-row">
          <span class="price-now">${formatMoney(deal.price)}</span>
          <span class="price-was">Was ${formatMoney(deal.was)}</span>
          <span class="discount-tag">-${pct}% · Save ${formatMoney(save)}</span>
          ${storeCount > 1 ? `<span class="compare-inline">${storeCount} stores</span>` : ''}
        </div>
        ${renderPriceMeter(deal)}
        <div class="spotlight-foot">
          <span class="meta-store">${escapeHtml(deal.source)} · ${escapeHtml(formatUtcShort(deal.checked))}</span>
          <div class="card-actions">
            <a class="btn-audit btn-xs" href="#/deal/${encodeURIComponent(deal.id)}">Audit</a>
            <a class="btn-store btn-xs" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">Shop ${escapeHtml(deal.store)} ↗</a>
          </div>
        </div>
      </article>
    `;
  };

  const renderTrapCard = (deal) => {
    if (!deal) return '';
    const pct = calcDiscountPct(deal.price, deal.was);
    const realSave = Math.round(calcRealSavings(deal.price, deal.street));
    return `
      <article class="spotlight-card is-trap-card">
        <div class="spotlight-top">
          <span class="trap-kicker">FAKE DISCOUNT EXPOSED</span>
          ${renderVerdictBadge(deal.verdict)}
        </div>
        <h3 class="spotlight-title">
          <a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a>
        </h3>
        <div class="price-row">
          <span class="price-now">${formatMoney(deal.price)}</span>
          <span class="price-was">Amazon lists ${formatMoney(deal.was)}</span>
          <span class="trap-tag">Claimed -${pct}% · Real save ${formatMoney(realSave)}</span>
        </div>
        ${renderPriceMeter(deal)}
        <div class="spotlight-foot">
          <span class="meta-store">Best Buy MSRP is $350 · ${escapeHtml(formatUtcShort(deal.checked))}</span>
          <div class="card-actions">
            <button type="button" class="btn-trap btn-xs" data-filter="integrity" data-value="caution">All ${stats.cautionCount} Traps →</button>
          </div>
        </div>
      </article>
    `;
  };

  return `
    <section class="spotlight-section" aria-label="Verified steals vs exposed fake discounts">
      <div class="spotlight-grid">
        ${steals.map(renderStealCard).join('')}
        ${renderTrapCard(trap)}
      </div>
    </section>
  `;
}

export function renderDealCard(deal, shortlistIds) {
  const pct = calcDiscountPct(deal.price, deal.was);
  const realSave = calcRealSavings(deal.price, deal.street);
  const saved = shortlistIds.has(deal.id);
  const offers = Array.isArray(deal.offers) && deal.offers.length > 1 ? deal.offers : null;
  const spread = calcStoreSpread(deal);
  const caution = deal.verdict === 'routine-sale' || deal.verdict === 'inflated-msrp';

  return `
    <article class="deal-card${caution ? ' is-caution' : ''}">
      <div class="card-top">
        <div class="card-badges">
          ${renderVerdictBadge(deal.verdict)}
          <span class="store-tag">${escapeHtml(deal.store)}</span>
          <span class="cat-label">${categoryIcon(deal.category)} ${escapeHtml(deal.category)}</span>
          ${spread >= 10 ? `<span class="spread-mini">Save ${formatMoney(spread)} vs rivals</span>` : ''}
        </div>
        <button type="button" class="btn-save${saved ? ' is-saved' : ''}" data-action="toggle-shortlist" data-id="${escapeHtml(deal.id)}" aria-pressed="${saved}">
          ${saved ? 'In Bag ✓' : '+ Bag'}
        </button>
      </div>

      <h3 class="deal-title">
        <a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a>
      </h3>

      <div class="price-band">
        <div class="price-primary">
          <span class="price-now">${formatMoney(deal.price)}</span>
          <span class="price-was">${formatMoney(deal.was)}</span>
          <span class="discount-tag">-${pct}%</span>
          <span class="real-save-chip">${realSave > 0 ? `Real -${formatMoney(realSave)} vs street` : 'Routine street price'}</span>
        </div>
        ${renderPriceMeter(deal)}
      </div>

      <p class="deal-evidence">${escapeHtml(deal.evidence)}</p>

      ${
        offers
          ? `<div class="compare-strip">
              <span class="compare-label">${offers.length} stores:</span>
              <div class="compare-chips">
                ${offers
                  .map(
                    (o, i) =>
                      `<a href="${escapeHtml(o.url)}" target="_blank" rel="noopener noreferrer" class="store-chip${i === 0 ? ' is-best' : ''}">${escapeHtml(o.store)} <strong>${formatMoney(o.price)}</strong></a>`,
                  )
                  .join('')}
              </div>
            </div>`
          : `<p class="deal-condition"><strong>Terms:</strong> ${escapeHtml(deal.condition)}</p>`
      }

      <div class="card-footer">
        <div class="provenance">
          <span>${escapeHtml(deal.source)} · <span class="prov-time">${escapeHtml(formatUtcShort(deal.checked))}</span></span>
        </div>
        <div class="card-actions">
          <a class="btn-audit btn-xs" href="#/deal/${encodeURIComponent(deal.id)}">Price Audit</a>
          <a class="btn-store btn-xs" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">Shop ${escapeHtml(deal.store)} ↗</a>
        </div>
      </div>
    </article>
  `;
}

export function renderHomeView({ allDeals, visibleDeals, filters, stats, shortlistIds, showTools, toolsHtml }) {
  const categories = getCategories(allDeals);
  const stores = getStores(allDeals);
  const filtered = hasActiveFilters(filters);
  const hideFakeActive = filters.integrity === 'verified' || filters.integrity === 'lows';

  const minOptions = [
    { val: 0, label: 'Any %' },
    { val: 20, label: '20%+' },
    { val: 30, label: '30%+' },
    { val: 40, label: '40%+' },
    { val: 50, label: '50%+' },
  ];

  const integrityOptions = [
    { val: 'all', label: 'All Verdicts' },
    { val: 'lows', label: 'All-Time Lows' },
    { val: 'compare', label: 'Multi-Store' },
    { val: 'caution', label: `Traps (${stats.cautionCount})` },
  ];

  const orderedDeals = filtered
    ? visibleDeals
    : [
        ...visibleDeals.filter((d) => !d.featured && !d.featuredTrap),
        ...visibleDeals.filter((d) => d.featured || d.featuredTrap),
      ];

  return `
    <section class="hero-ledger">
      <div class="hero-copy">
        <p class="eyebrow">BLACK FRIDAY 2026 INDEPENDENT PRICE AUDIT · NOV 27, 2026</p>
        <h1>Real Black Friday deals, audited against 90-day street prices.</h1>
      </div>
      <div class="kpi-strip" aria-label="Audit summary metrics">
        <div class="kpi-cell">
          <span class="kpi-val">${stats.total}</span>
          <span class="kpi-label">Audited Deals</span>
        </div>
        <div class="kpi-cell kpi-emerald">
          <span class="kpi-val">${stats.allTimeLows}</span>
          <span class="kpi-label">All-Time Lows</span>
        </div>
        <div class="kpi-cell kpi-teal">
          <span class="kpi-val">${stats.multiStoreCount}</span>
          <span class="kpi-label">Multi-Store Checks</span>
        </div>
        <div class="kpi-cell kpi-crimson">
          <span class="kpi-val">${stats.cautionCount}</span>
          <span class="kpi-label">Fake / Routine Traps</span>
        </div>
      </div>
    </section>

    <section class="filter-panel" aria-label="Search and filter deals">
      <div class="filter-top">
        <label class="search-wrap" for="deal-search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m13.5 13.5 3.5 3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          <input id="deal-search" type="search" value="${escapeHtml(filters.q)}" placeholder="Search ${stats.total} deals, brands, stores, or evidence..." autocomplete="off">
        </label>

        <div class="filter-selects">
          <label class="select-field">
            <span>Store</span>
            <select id="store-filter">
              <option value="All"${filters.store === 'All' ? ' selected' : ''}>All (${stats.storeCount})</option>
              ${stores
                .map(
                  (s) =>
                    `<option value="${escapeHtml(s.name)}"${filters.store === s.name ? ' selected' : ''}>${escapeHtml(s.name)} (${s.count})</option>`,
                )
                .join('')}
            </select>
          </label>

          <label class="select-field">
            <span>Max</span>
            <select id="max-price-filter">
              <option value="0"${filters.maxPrice === 0 ? ' selected' : ''}>Any $</option>
              <option value="100"${filters.maxPrice === 100 ? ' selected' : ''}>Under $100</option>
              <option value="250"${filters.maxPrice === 250 ? ' selected' : ''}>Under $250</option>
              <option value="500"${filters.maxPrice === 500 ? ' selected' : ''}>Under $500</option>
              <option value="1000"${filters.maxPrice === 1000 ? ' selected' : ''}>Under $1,000</option>
            </select>
          </label>

          <label class="select-field">
            <span>Sort</span>
            <select id="sort-select">
              <option value="verdict"${filters.sort === 'verdict' ? ' selected' : ''}>Best Verdict</option>
              <option value="real-savings"${filters.sort === 'real-savings' ? ' selected' : ''}>Real $ vs 90d</option>
              <option value="discount"${filters.sort === 'discount' ? ' selected' : ''}>Biggest % Off</option>
              <option value="spread"${filters.sort === 'spread' ? ' selected' : ''}>Store Spread</option>
              <option value="price-asc"${filters.sort === 'price-asc' ? ' selected' : ''}>Lowest Price</option>
            </select>
          </label>
        </div>
      </div>

      <div class="filter-rails">
        <div class="pill-group" role="group" aria-label="Category filter">
          ${categories
            .map(
              (c) =>
                `<button type="button" class="pill${filters.cat === c.name ? ' is-active' : ''}" data-filter="cat" data-value="${escapeHtml(c.name)}">${escapeHtml(c.name)} <span class="pill-n">${c.count}</span></button>`,
            )
            .join('')}
        </div>

        <div class="sub-rails">
          <div class="pill-group" role="group" aria-label="Minimum discount filter">
            <span class="rail-label">Off:</span>
            ${minOptions
              .map(
                (opt) =>
                  `<button type="button" class="pill pill-sm${filters.min === opt.val ? ' is-active' : ''}" data-filter="min" data-value="${opt.val}">${opt.label}</button>`,
              )
              .join('')}
          </div>

          <div class="pill-group" role="group" aria-label="Deal integrity filter">
            <button type="button" class="pill pill-sm pill-hide-fake${hideFakeActive ? ' is-on' : ''}" data-action="toggle-hide-fake">
              ${hideFakeActive ? '✓ Hiding Fake Traps' : 'Hide Fake Traps'}
            </button>
            ${integrityOptions
              .map(
                (opt) =>
                  `<button type="button" class="pill pill-sm${filters.integrity === opt.val ? ' is-active' : ''}" data-filter="integrity" data-value="${opt.val}">${opt.label}</button>`,
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>

    ${!filtered && !showTools ? renderSpotlightStrip(allDeals, stats) : ''}

    <div class="workspace-shell${showTools ? ' has-tools' : ''}">
      <section class="ledger-section" aria-label="Verified Black Friday deal ledger">
        <div class="results-bar">
          <div class="results-count">
            Showing <strong>${visibleDeals.length}</strong> of ${allDeals.length} audited deals
            ${
              filtered
                ? `<span class="active-summary">${
                    [
                      filters.cat !== 'All' ? filters.cat : '',
                      filters.store !== 'All' ? filters.store : '',
                      filters.min > 0 ? `${filters.min}%+ off` : '',
                      filters.maxPrice > 0 ? `≤ ${formatMoney(filters.maxPrice)}` : '',
                      filters.integrity === 'verified'
                        ? 'Fake Traps Hidden'
                        : filters.integrity !== 'all'
                          ? integrityOptions.find((x) => x.val === filters.integrity)?.label
                          : '',
                      filters.q.trim() ? `"${filters.q.trim()}"` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')
                  }</span>`
                : `<span class="avg-pill">Avg real drop: -${stats.avgRealPct}% vs 90d street</span>`
            }
          </div>
          <div class="results-actions">
            ${filtered ? '<button type="button" class="btn-reset btn-xs" data-action="reset-filters">Reset</button>' : ''}
            <button type="button" class="btn-audit btn-xs" data-action="toggle-tools">${showTools ? 'Hide Tools Panel' : 'Open Budget Bag & Calculator'}</button>
          </div>
        </div>

        <div id="deal-grid" class="deal-grid${showTools ? ' is-compact' : ''}">
          ${
            orderedDeals.length
              ? orderedDeals.map((deal) => renderDealCard(deal, shortlistIds)).join('')
              : `<div class="empty-state">
                  <h3>No deals match those exact filters.</h3>
                  <p>Try lowering the minimum discount or clearing the max price cap.</p>
                  <button type="button" class="btn-store" data-action="reset-filters">Show All ${allDeals.length} Deals</button>
                </div>`
          }
        </div>
      </section>

      ${showTools ? `<aside id="tools-dock" class="tools-dock" aria-label="Budget bag and deal reality calculator">${toolsHtml || ''}</aside>` : ''}
    </div>
  `;
}
