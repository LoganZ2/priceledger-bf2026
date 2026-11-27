// Lazy-loaded Same-Product Cross-Store Comparison board (#/compare).
// Loaded on demand via dynamic import() to keep first-load bundle lean.

import { VERDICT_META, formatMoney, formatUtcShort } from './verdict.js';
import { escapeHtml } from './render.js';

export function renderCompareBoardView(allDeals, shortlistIds) {
  const multiDeals = allDeals.filter((d) => Array.isArray(d.offers) && d.offers.length > 1);

  return `
    <section class="subpage-head">
      <a href="#/" class="back-link">← Back to Full Deal Ledger</a>
      <h1>Same-Product Cross-Store Price Comparison</h1>
      <p class="subpage-lead">${multiDeals.length} flagship Black Friday products verified simultaneously across Amazon, Best Buy, Walmart, Target, B&H Photo, and PlayStation Direct on Nov 27, 2026.</p>
    </section>

    <div class="compare-board">
      ${multiDeals
        .map((deal) => {
          const meta = VERDICT_META[deal.verdict] || VERDICT_META['strong-deal'];
          const sortedOffers = [...deal.offers].sort((a, b) => a.price - b.price);
          const bestPrice = sortedOffers[0].price;
          const worstPrice = sortedOffers[sortedOffers.length - 1].price;
          const spread = Number((worstPrice - bestPrice).toFixed(2));
          const saved = shortlistIds.has(deal.id);

          return `
            <article class="compare-card">
              <div class="compare-card-head">
                <div>
                  <div class="card-badges">
                    <span class="verdict-pill tone-${meta.tone}">${escapeHtml(meta.short)}</span>
                    <span class="cat-label">${escapeHtml(deal.category)}</span>
                    ${spread > 0 ? `<span class="spread-badge">Save up to ${formatMoney(spread)} by picking store</span>` : '<span class="spread-badge is-matched">Price-matched across stores</span>'}
                  </div>
                  <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h2>
                </div>
                <button type="button" class="btn-save${saved ? ' is-saved' : ''}" data-action="toggle-shortlist" data-id="${escapeHtml(deal.id)}">${saved ? 'In Shortlist ✓' : '+ Shortlist'}</button>
              </div>

              <div class="offer-table" role="table" aria-label="Store prices for ${escapeHtml(deal.title)}">
                ${sortedOffers
                  .map((offer, idx) => {
                    const diff = Number((offer.price - bestPrice).toFixed(2));
                    const badge =
                      idx === 0
                        ? '<span class="best-pill">BEST PRICE</span>'
                        : diff === 0
                          ? '<span class="matched-pill">MATCHED</span>'
                          : `<span class="delta-pill">+${formatMoney(diff)}</span>`;
                    return `
                      <div class="offer-row${diff === 0 ? ' is-leader' : ''}" role="row">
                        <div class="offer-store" role="cell">
                          <strong>${escapeHtml(offer.store)}</strong>
                          ${badge}
                        </div>
                        <div class="offer-note" role="cell">${escapeHtml(offer.note)}</div>
                        <div class="offer-price" role="cell">${formatMoney(offer.price)}</div>
                        <div class="offer-cta" role="cell">
                          <a class="btn-store btn-sm" href="${escapeHtml(offer.url)}" target="_blank" rel="noopener noreferrer">Open Store ↗</a>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>

              <div class="compare-card-foot">
                <span>Usual MSRP ${formatMoney(deal.was)} · Typical street ${formatMoney(deal.street)}</span>
                <span>Verified via ${escapeHtml(deal.source)} · ${escapeHtml(formatUtcShort(deal.checked))}</span>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}
