// Pure HTML template renderers for PriceLedger masthead, filters, spotlight picks,
// deal ledger grid, and cross-store comparison board.

import {
  VERDICT_META,
  calcDiscountPct,
  calcRealDiscountPct,
  calcRealSavings,
  calcSavings,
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

export function renderMasthead({ route, stats, shortlistIds, shortlistTotal, updatedUtc }) {
  const nav = [
    { id: 'home', href: '#/', label: 'Deal Ledger' },
    { id: 'compare', href: '#/compare', label: `Compare Stores (${stats.multiStoreCount})` },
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
        <span class="live-stamp" title="Last full store price audit">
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
        <button type="button" class="shortlist-btn" data-action="open-shortlist">
          Shortlist <span class="shortlist-count">${shortlistIds.size}</span>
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

function renderSpotlightStrip(deals, shortlistIds) {
  const picks = deals.filter((d) => d.featured).slice(0, 3);
  if (!picks.length) return '';

  return `
    <section class="spotlight-section" aria-label="Top verified all-time low picks">
      <div class="section-head">
        <h2>Verified All-Time Low Flagships</h2>
        <span class="section-note">Beating 90-day street lows across major US retailers today</span>
      </div>
      <div class="spotlight-grid">
        ${picks
          .map((deal) => {
            const pct = calcDiscountPct(deal.price, deal.was);
            const save = calcSavings(deal.price, deal.was);
            const realSave = calcRealSavings(deal.price, deal.street);
            const saved = shortlistIds.has(deal.id);
            const storeCount = deal.offers ? deal.offers.length : 1;
            return `
              <article class="spotlight-card">
                <div class="spotlight-top">
                  <span class="cat-chip">${categoryIcon(deal.category)} ${escapeHtml(deal.category)}</span>
                  ${renderVerdictBadge(deal.verdict)}
                </div>
                <h3 class="spotlight-title">
                  <a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a>
                </h3>
                <div class="price-row">
                  <span class="price-now">${formatMoney(deal.price)}</span>
                  <span class="price-was">Was ${formatMoney(deal.was)}</span>
                  <span class="discount-tag">-${pct}% · Save ${formatMoney(Math.round(save))}</span>
                </div>
                <p class="street-line">
                  Street <strong>${formatMoney(deal.street)}</strong> · Real save <strong>${formatMoney(Math.round(realSave))}</strong>
                  ${storeCount > 1 ? ` · <span class="compare-inline">${storeCount} stores</span>` : ''}
                </p>
                <div class="spotlight-foot">
                  <span class="meta-store"><strong>${escapeHtml(deal.store)}</strong> · ${escapeHtml(deal.source)} · ${escapeHtml(formatUtcShort(deal.checked))}</span>
                  <div class="card-actions">
                    <a class="btn-audit btn-xs" href="#/deal/${encodeURIComponent(deal.id)}">Audit</a>
                    <a class="btn-store btn-xs" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">Shop ${escapeHtml(deal.store)} ↗</a>
                  </div>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

export function renderDealCard(deal, shortlistIds) {
  const pct = calcDiscountPct(deal.price, deal.was);
  const save = calcSavings(deal.price, deal.was);
  const realSave = calcRealSavings(deal.price, deal.street);
  const realPct = calcRealDiscountPct(deal.price, deal.street);
  const saved = shortlistIds.has(deal.id);
  const offers = Array.isArray(deal.offers) && deal.offers.length > 1 ? deal.offers : null;
  const caution = deal.verdict === 'routine-sale' || deal.verdict === 'inflated-msrp';

  return `
    <article class="deal-card${caution ? ' is-caution' : ''}">
      <div class="card-top">
        <div class="card-badges">
          ${renderVerdictBadge(deal.verdict)}
          <span class="store-tag">${escapeHtml(deal.store)}</span>
          <span class="cat-label">${categoryIcon(deal.category)} ${escapeHtml(deal.category)}</span>
        </div>
        <button type="button" class="btn-save${saved ? ' is-saved' : ''}" data-action="toggle-shortlist" data-id="${escapeHtml(deal.id)}" aria-pressed="${saved}">
          ${saved ? 'In Shortlist ✓' : '+ Shortlist'}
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
        </div>
        <div class="price-audit-note">
          <span>MSRP cut <strong>${formatMoney(save)}</strong></span>
          <span class="sep" aria-hidden="true">·</span>
          <span>Typical street <strong>${formatMoney(deal.street)}</strong>${realSave > 0 ? ` (real -${realPct}% / ${formatMoney(realSave)})` : ' (matches normal price)'}</span>
        </div>
      </div>

      <p class="deal-evidence">${escapeHtml(deal.evidence)}</p>
      <p class="deal-condition"><strong>Terms:</strong> ${escapeHtml(deal.condition)}</p>

      ${
        offers
          ? `<div class="compare-strip">
              <span class="compare-label">Compare ${offers.length} stores:</span>
              <div class="compare-chips">
                ${offers
                  .map(
                    (o, i) =>
                      `<a href="${escapeHtml(o.url)}" target="_blank" rel="noopener noreferrer" class="store-chip${i === 0 ? ' is-best' : ''}">${escapeHtml(o.store)} <strong>${formatMoney(o.price)}</strong></a>`,
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }

      <div class="card-footer">
        <div class="provenance">
          <span class="prov-source">Source: ${escapeHtml(deal.source)}</span>
          <span class="prov-time">${escapeHtml(formatUtcShort(deal.checked))}</span>
        </div>
        <div class="card-actions">
          <a class="btn-audit" href="#/deal/${encodeURIComponent(deal.id)}">Price Audit</a>
          <a class="btn-store" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${escapeHtml(deal.store)} ↗</a>
        </div>
      </div>
    </article>
  `;
}

export function renderHomeView({ allDeals, visibleDeals, filters, stats, shortlistIds }) {
  const categories = getCategories(allDeals);
  const stores = getStores(allDeals);
  const filtered = hasActiveFilters(filters);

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
    { val: 'verified', label: 'Hide Caution' },
    { val: 'compare', label: 'Multi-Store' },
    { val: 'caution', label: 'Caution Flags' },
  ];

  return `
    <section class="hero-ledger">
      <div class="hero-copy">
        <p class="eyebrow">INDEPENDENT BLACK FRIDAY PRICE LEDGER · NOV 27, 2026</p>
        <h1>Real Black Friday deals, audited against actual street prices.</h1>
      </div>
      <div class="kpi-strip" aria-label="Audit summary metrics">
        <div class="kpi-cell">
          <span class="kpi-val">${stats.total}</span>
          <span class="kpi-label">Verified Deals</span>
        </div>
        <div class="kpi-cell kpi-emerald">
          <span class="kpi-val">${stats.allTimeLows}</span>
          <span class="kpi-label">All-Time Lows</span>
        </div>
        <div class="kpi-cell kpi-teal">
          <span class="kpi-val">${stats.multiStoreCount}</span>
          <span class="kpi-label">Multi-Store Checks</span>
        </div>
        <div class="kpi-cell kpi-amber">
          <span class="kpi-val">${stats.cautionCount}</span>
          <span class="kpi-label">Routine / MSRP Flags</span>
        </div>
      </div>
    </section>

    <section class="filter-panel" aria-label="Search and filter deals">
      <div class="filter-top">
        <label class="search-wrap" for="deal-search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m13.5 13.5 3.5 3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          <input id="deal-search" type="search" value="${escapeHtml(filters.q)}" placeholder="Search ${stats.total} verified deals, brands, stores, or evidence..." autocomplete="off">
        </label>

        <div class="filter-selects">
          <label class="select-field">
            <span>Store</span>
            <select id="store-filter">
              <option value="All"${filters.store === 'All' ? ' selected' : ''}>All Stores (${stats.storeCount})</option>
              ${stores
                .map(
                  (s) =>
                    `<option value="${escapeHtml(s.name)}"${filters.store === s.name ? ' selected' : ''}>${escapeHtml(s.name)} (${s.count})</option>`,
                )
                .join('')}
            </select>
          </label>

          <label class="select-field">
            <span>Sort</span>
            <select id="sort-select">
              <option value="verdict"${filters.sort === 'verdict' ? ' selected' : ''}>Best Verdict First</option>
              <option value="discount"${filters.sort === 'discount' ? ' selected' : ''}>Biggest % Off</option>
              <option value="savings"${filters.sort === 'savings' ? ' selected' : ''}>Biggest $ Saved</option>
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
            <span class="rail-label">Discount:</span>
            ${minOptions
              .map(
                (opt) =>
                  `<button type="button" class="pill pill-sm${filters.min === opt.val ? ' is-active' : ''}" data-filter="min" data-value="${opt.val}">${opt.label}</button>`,
              )
              .join('')}
          </div>

          <div class="pill-group" role="group" aria-label="Deal integrity filter">
            <span class="rail-label">Integrity:</span>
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

    ${!filtered ? renderSpotlightStrip(allDeals, shortlistIds) : ''}

    <section class="ledger-section" aria-label="Verified Black Friday deal ledger">
      <div class="results-bar">
        <div class="results-count">
          Showing <strong>${visibleDeals.length}</strong> of ${allDeals.length} verified deals
          ${
            filtered
              ? `<span class="active-summary">${
                  [
                    filters.cat !== 'All' ? filters.cat : '',
                    filters.store !== 'All' ? filters.store : '',
                    filters.min > 0 ? `${filters.min}%+ off` : '',
                    filters.integrity !== 'all' ? integrityOptions.find((x) => x.val === filters.integrity)?.label : '',
                    filters.q.trim() ? `"${filters.q.trim()}"` : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')
                }</span>`
              : ''
          }
        </div>
        ${filtered ? '<button type="button" class="btn-reset" data-action="reset-filters">Reset Filters</button>' : ''}
      </div>

      <div id="deal-grid" class="deal-grid">
        ${
          visibleDeals.length
            ? (filtered ? visibleDeals : [...visibleDeals.filter((d) => !d.featured), ...visibleDeals.filter((d) => d.featured)])
                .map((deal) => renderDealCard(deal, shortlistIds))
                .join('')
            : `<div class="empty-state">
                <h3>No deals match those exact filters.</h3>
                <p>Try lowering the minimum discount or switching Deal Integrity back to All Verdicts.</p>
                <button type="button" class="btn-store" data-action="reset-filters">Show All ${allDeals.length} Deals</button>
              </div>`
        }
      </div>
    </section>
  `;
}
