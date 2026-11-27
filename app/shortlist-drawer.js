// Lazy-loaded Shopping Shortlist & Real-Savings Budget Drawer for PriceLedger.

import {
  VERDICT_META,
  calcRealSavings,
  calcSavings,
  formatMoney,
  formatMoneyExact,
} from './verdict.js';
import { escapeHtml } from './render.js';

export function renderShortlistDrawer(deals, shortlistIds) {
  const savedDeals = deals.filter((d) => shortlistIds.has(d.id));
  const totalSpend = savedDeals.reduce((sum, d) => sum + d.price, 0);
  const totalMsrp = savedDeals.reduce((sum, d) => sum + d.was, 0);
  const totalStreet = savedDeals.reduce((sum, d) => sum + d.street, 0);
  const realSavings = savedDeals.reduce((sum, d) => sum + calcRealSavings(d.price, d.street), 0);
  const headlineSavings = savedDeals.reduce((sum, d) => sum + calcSavings(d.price, d.was), 0);
  const cautionItems = savedDeals.filter((d) => d.verdict === 'routine-sale' || d.verdict === 'inflated-msrp');

  return `
    <div class="drawer-backdrop" data-action="close-shortlist"></div>
    <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Shortlist budget calculator">
      <div class="drawer-head">
        <div>
          <p class="eyebrow">SHOPPER BUDGET CALCULATOR</p>
          <h2>Your Shortlist (${savedDeals.length})</h2>
        </div>
        <button type="button" class="btn-close" data-action="close-shortlist" aria-label="Close shortlist">✕</button>
      </div>

      ${
        savedDeals.length
          ? `
            <div class="budget-summary">
              <div class="budget-main">
                <span>Estimated Checkout Total</span>
                <strong>${formatMoneyExact(totalSpend)}</strong>
              </div>
              <div class="budget-rows">
                <div class="budget-row is-real">
                  <span>Real Savings vs Typical Street (${formatMoney(totalStreet)})</span>
                  <strong>${formatMoneyExact(realSavings)}</strong>
                </div>
                <div class="budget-row">
                  <span>Headline Savings vs MSRP (${formatMoney(totalMsrp)})</span>
                  <strong>${formatMoneyExact(headlineSavings)}</strong>
                </div>
              </div>
              ${
                cautionItems.length
                  ? `<p class="budget-warn">Note: ${cautionItems.length} saved item${cautionItems.length > 1 ? 's carry' : ' carries'} a Routine Sale or MSRP Caution flag.</p>`
                  : `<p class="budget-good">All ${savedDeals.length} saved items pass PriceLedger's verified deal threshold.</p>`
              }
            </div>

            <div class="drawer-list">
              ${savedDeals
                .map((deal) => {
                  const meta = VERDICT_META[deal.verdict];
                  return `
                    <div class="drawer-item">
                      <div class="drawer-item-top">
                        <span class="verdict-pill tone-${meta.tone}">${escapeHtml(meta.short)}</span>
                        <span class="store-tag">${escapeHtml(deal.store)}</span>
                        <button type="button" class="btn-remove" data-action="toggle-shortlist" data-id="${escapeHtml(deal.id)}">Remove</button>
                      </div>
                      <a href="#/deal/${encodeURIComponent(deal.id)}" class="drawer-item-title" data-action="close-shortlist">${escapeHtml(deal.title)}</a>
                      <div class="drawer-item-foot">
                        <span class="drawer-price">${formatMoneyExact(deal.price)} <del>${formatMoney(deal.was)}</del></span>
                        <a href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer" class="drawer-shop-link">Shop ↗</a>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>

            <div class="drawer-foot">
              <button type="button" class="btn-reset" data-action="clear-shortlist">Clear Shortlist</button>
              <button type="button" class="btn-store" data-action="close-shortlist">Continue Browsing</button>
            </div>
          `
          : `
            <div class="drawer-empty">
              <h3>Your shopping shortlist is empty</h3>
              <p>Click <strong>+ Shortlist</strong> on any verified deal to compare your total budget against real 90-day street savings.</p>
              <button type="button" class="btn-store" data-action="close-shortlist">Browse 38 Audited Deals</button>
            </div>
          `
      }
    </div>
  `;
}
