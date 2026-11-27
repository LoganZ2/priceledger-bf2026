// Lazy-loaded detail module for single-deal Price Audit (#/deal/<id>) with inline SVG
// Price Reality Benchmark Chart, Cross-Store Comparison Table, and Audit Rubric (#/methodology).

import {
  VERDICT_META,
  calcDiscountPct,
  calcRealDiscountPct,
  calcRealSavings,
  calcSavings,
  calcStoreSpread,
  formatMoney,
  formatMoneyExact,
  formatUtcShort,
} from './verdict.js';
import { escapeHtml } from './render.js';

function renderSvgPriceChart(deal, offers) {
  const maxVal = Math.max(deal.was, deal.street, ...offers.map((o) => o.price)) * 1.05;
  const BAR_X = 116;
  const BAR_MAX_W = 355;
  const xFor = (val) => BAR_X + Math.max(18, Math.round((val / maxVal) * BAR_MAX_W));

  const msrpX = xFor(deal.was);
  const streetX = xFor(deal.street);
  const bestX = xFor(deal.price);

  const rows = [
    { label: 'Official MSRP', val: deal.was, x: msrpX, color: '#9E9384', dash: true },
    { label: '90-Day Street', val: deal.street, x: streetX, color: '#B36B12', dash: false },
    ...offers.slice(0, 4).map((o, i) => ({
      label: o.store,
      val: o.price,
      x: xFor(o.price),
      color: i === 0 ? '#17603B' : '#1A5676',
      dash: false,
      isBest: i === 0,
    })),
  ];

  const rowH = 26;
  const height = 28 + rows.length * rowH;

  return `
    <div class="svg-chart-wrap" aria-label="Verified price comparison chart">
      <div class="scale-header">
        <span>Verified Price Reality vs. Retailers (USD)</span>
        <span>Spread across stores: ${calcStoreSpread(deal) > 0 ? formatMoneyExact(calcStoreSpread(deal)) : 'Matched'}</span>
      </div>
      <svg viewBox="0 0 560 ${height}" class="price-svg" role="img" aria-label="Horizontal bar chart comparing MSRP, 90-day typical street price, and live store prices">
        ${rows
          .map((row, idx) => {
            const y = 16 + idx * rowH;
            const scaledW = row.x - BAR_X;
            return `
              <g transform="translate(0, ${y})">
                <text x="4" y="12" font-size="11" font-weight="${row.isBest ? '700' : '600'}" fill="#181614">${escapeHtml(row.label)}</text>
                <rect x="${BAR_X}" y="1" width="${BAR_MAX_W}" height="14" rx="4" fill="#EFEAE1" />
                <rect x="${BAR_X}" y="1" width="${scaledW}" height="14" rx="4" fill="${row.color}" opacity="${row.dash ? '0.45' : '0.92'}" />
                <text x="${row.x + 6}" y="12" font-size="11" font-weight="700" font-family="ui-monospace, Menlo, monospace" fill="${row.isBest ? '#17603B' : '#181614'}">${formatMoneyExact(row.val)}</text>
              </g>
            `;
          })
          .join('')}
        <line x1="${streetX}" y1="10" x2="${streetX}" y2="${height - 8}" stroke="#B36B12" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.85" />
        <line x1="${bestX}" y1="10" x2="${bestX}" y2="${height - 8}" stroke="#17603B" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.85" />
      </svg>
    </div>
  `;
}

export function renderDealAuditView(deal, allDeals, shortlistIds) {
  if (!deal) {
    return `
      <section class="empty-state">
        <h2>Deal listing not found</h2>
        <p>Return to the full Black Friday 2026 PriceLedger to browse all ${allDeals.length} audited listings.</p>
        <a href="#/" class="btn-store">Back to Deal Ledger</a>
      </section>
    `;
  }

  const meta = VERDICT_META[deal.verdict] || VERDICT_META['strong-deal'];
  const pct = calcDiscountPct(deal.price, deal.was);
  const msrpSave = calcSavings(deal.price, deal.was);
  const realSave = calcRealSavings(deal.price, deal.street);
  const realPct = calcRealDiscountPct(deal.price, deal.street);
  const saved = shortlistIds.has(deal.id);

  const offers = Array.isArray(deal.offers) && deal.offers.length > 0
    ? [...deal.offers].sort((a, b) => a.price - b.price)
    : [{ store: deal.store, price: deal.price, note: deal.condition, url: deal.url }];
  const bestOfferPrice = offers[0].price;

  const related = allDeals
    .filter((d) => d.category === deal.category && d.id !== deal.id)
    .slice(0, 3);

  return `
    <div class="audit-wrap">
      <div class="audit-breadcrumb">
        <a href="#/" class="back-link">← Back to Deal Ledger</a>
        <span class="crumb-sep">/</span>
        <span>${escapeHtml(deal.category)}</span>
      </div>

      <article class="audit-hero">
        <div class="audit-head-top">
          <div class="card-badges">
            <span class="verdict-pill tone-${meta.tone}">${escapeHtml(meta.short)}</span>
            <span class="store-tag">${escapeHtml(deal.store)}</span>
            <span class="cat-label">${escapeHtml(deal.brand)} · ${escapeHtml(deal.category)}</span>
          </div>
          <span class="prov-time">Checked ${escapeHtml(formatUtcShort(deal.checked))}</span>
        </div>

        <h1 class="audit-title">${escapeHtml(deal.title)}</h1>

        <div class="audit-grid">
          <div class="audit-price-box">
            <div class="audit-price-main">
              <span class="audit-now">${formatMoneyExact(deal.price)}</span>
              <span class="audit-was">MSRP ${formatMoneyExact(deal.was)}</span>
              <span class="discount-tag discount-lg">-${pct}% OFF</span>
            </div>

            <div class="savings-split">
              <div class="split-item split-real">
                <span class="split-label">Real Savings vs 90-Day Street (${formatMoney(deal.street)})</span>
                <strong class="split-val">${realSave > 0 ? `${formatMoneyExact(realSave)} (-${realPct}%)` : '$0.00 (Routine price)'}</strong>
              </div>
              <div class="split-item">
                <span class="split-label">Headline Savings vs Official MSRP (${formatMoney(deal.was)})</span>
                <strong class="split-val">${formatMoneyExact(msrpSave)} (-${pct}%)</strong>
              </div>
            </div>

            ${renderSvgPriceChart(deal, offers)}

            <div class="audit-cta-row">
              <a class="btn-store btn-lg" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">Shop at ${escapeHtml(deal.store)} ↗</a>
              <button type="button" class="btn-save btn-lg${saved ? ' is-saved' : ''}" data-action="toggle-shortlist" data-id="${escapeHtml(deal.id)}">
                ${saved ? 'Saved in Budget Bag ✓' : '+ Add to Budget Bag'}
              </button>
            </div>
          </div>

          <div class="audit-verdict-box tone-box-${meta.tone}">
            <p class="eyebrow">DEAL INTEGRITY VERDICT</p>
            <h2>${escapeHtml(meta.label)}</h2>
            <p class="verdict-summary">${escapeHtml(meta.explainer)}</p>

            <div class="audit-fact-list">
              <div class="fact-row">
                <span class="fact-key">Audit Evidence</span>
                <p class="fact-val">${escapeHtml(deal.evidence)}</p>
              </div>
              <div class="fact-row">
                <span class="fact-key">Code / Condition</span>
                <p class="fact-val">${escapeHtml(deal.condition)}</p>
              </div>
              <div class="fact-row">
                <span class="fact-key">Verified Source</span>
                <p class="fact-val">${escapeHtml(deal.source)} · ${escapeHtml(formatUtcShort(deal.checked))}</p>
              </div>
            </div>
          </div>
        </div>
      </article>

      <section class="audit-stores-panel">
        <div class="section-head">
          <h2>${offers.length > 1 ? `Cross-Store Live Price Check (${offers.length} Retailers)` : 'Verified Store Listing'}</h2>
          <span class="section-note">Direct retailer links verified on Nov 27, 2026</span>
        </div>

        <div class="offer-table" role="table">
          ${offers
            .map((offer, i) => {
              const delta = Number((offer.price - bestOfferPrice).toFixed(2));
              const badge =
                i === 0
                  ? '<span class="best-pill">BEST VERIFIED PRICE</span>'
                  : delta === 0
                    ? '<span class="matched-pill">MATCHED LOW</span>'
                    : `<span class="delta-pill">+${formatMoney(delta)} vs best</span>`;
              return `
                <div class="offer-row${delta === 0 ? ' is-leader' : ''}" role="row">
                  <div class="offer-store" role="cell">
                    <strong>${escapeHtml(offer.store)}</strong>
                    ${badge}
                  </div>
                  <div class="offer-note" role="cell">${escapeHtml(offer.note)}</div>
                  <div class="offer-price" role="cell">${formatMoneyExact(offer.price)}</div>
                  <div class="offer-cta" role="cell">
                    <a class="btn-store btn-sm" href="${escapeHtml(offer.url)}" target="_blank" rel="noopener noreferrer">Open ${escapeHtml(offer.store)} ↗</a>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      ${
        related.length
          ? `<section class="related-section">
              <div class="section-head">
                <h2>More Audited ${escapeHtml(deal.category)} Deals</h2>
                <a href="#/?cat=${encodeURIComponent(deal.category)}" class="back-link">Filter all ${escapeHtml(deal.category)} →</a>
              </div>
              <div class="related-grid">
                ${related
                  .map((r) => {
                    const rMeta = VERDICT_META[r.verdict];
                    const rPct = calcDiscountPct(r.price, r.was);
                    return `
                      <a href="#/deal/${encodeURIComponent(r.id)}" class="related-card">
                        <div class="card-badges">
                          <span class="verdict-pill tone-${rMeta.tone}">${escapeHtml(rMeta.short)}</span>
                          <span class="store-tag">${escapeHtml(r.store)}</span>
                        </div>
                        <h3>${escapeHtml(r.title)}</h3>
                        <div class="price-primary">
                          <span class="price-now">${formatMoney(r.price)}</span>
                          <span class="price-was">${formatMoney(r.was)}</span>
                          <span class="discount-tag">-${rPct}%</span>
                        </div>
                      </a>
                    `;
                  })
                  .join('')}
              </div>
            </section>`
          : ''
      }
    </div>
  `;
}

export function renderMethodologyView(stats) {
  const tiers = Object.entries(VERDICT_META);
  return `
    <section class="subpage-head">
      <a href="#/" class="back-link">← Back to Deal Ledger</a>
      <h1>How PriceLedger Audits Black Friday Deals</h1>
      <p class="subpage-lead">Retailers routinely inflate MSRP reference tags during Black Friday. PriceLedger audits ${stats.total} live listings across ${stats.storeCount} retailers on November 27, 2026 against 90-day typical street prices.</p>
    </section>

    <section class="rubric-grid">
      ${tiers
        .map(
          ([, meta]) => `
            <article class="rubric-card tone-box-${meta.tone}">
              <span class="verdict-pill tone-${meta.tone}">${escapeHtml(meta.short)}</span>
              <h2>${escapeHtml(meta.label)}</h2>
              <p>${escapeHtml(meta.explainer)}</p>
            </article>
          `,
        )
        .join('')}
    </section>

    <section class="method-notes">
      <h2>Verification Rules</h2>
      <ul>
        <li><strong>Live November 27, 2026 Audit:</strong> Every price, retailer, and cross-store spread was verified on Friday, Nov 27, 2026 (UTC) against live store listings and major consumer-tech deal trackers.</li>
        <li><strong>Visual Price Position Meters:</strong> Every deal card plots Sale Price vs. 90-Day Typical Street vs. Official MSRP so inflated list-price tails are visible at a glance.</li>
        <li><strong>Honest Caution Flags:</strong> ${stats.cautionCount} of our ${stats.total} listings are explicitly flagged <em>Skip · Routine</em> or <em>Fake MSRP</em> so shoppers avoid artificial urgency.</li>
        <li><strong>Offline-First Privacy:</strong> PriceLedger runs completely locally from static files with zero third-party tracking scripts or network fetches.</li>
      </ul>
    </section>
  `;
}
