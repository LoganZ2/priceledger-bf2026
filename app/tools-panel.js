// Lazy-loaded Shopper Tools Dock: Budget Bag with configurable cap bar +
// Interactive "Is This Deal Real?" MSRP Inflation Audit Calculator.

import {
  VERDICT_META,
  calcRealSavings,
  calcSavings,
  evaluateCustomDeal,
  formatMoney,
  formatMoneyExact,
} from './verdict.js';
import { escapeHtml } from './render.js';

export function renderToolsDock({ deals, shortlistIds, budgetCap, calcInput }) {
  const savedDeals = deals.filter((d) => shortlistIds.has(d.id));
  const totalSpend = savedDeals.reduce((sum, d) => sum + d.price, 0);
  const totalMsrp = savedDeals.reduce((sum, d) => sum + d.was, 0);
  const totalStreet = savedDeals.reduce((sum, d) => sum + d.street, 0);
  const realSavings = savedDeals.reduce((sum, d) => sum + calcRealSavings(d.price, d.street), 0);
  const headlineSavings = savedDeals.reduce((sum, d) => sum + calcSavings(d.price, d.was), 0);
  const capPct = budgetCap > 0 ? Math.min(100, Math.round((totalSpend / budgetCap) * 100)) : 0;
  const overBudget = totalSpend > budgetCap;

  const evalResult = evaluateCustomDeal(calcInput.sale, calcInput.list, calcInput.street);

  return `
    <div class="tool-card">
      <div class="tool-head">
        <div>
          <p class="eyebrow">BLACK FRIDAY BUDGET BAG</p>
          <h2>Shortlist (${savedDeals.length}) · ${formatMoneyExact(totalSpend)}</h2>
        </div>
        <button type="button" class="btn-close-sm" data-action="toggle-tools" aria-label="Close tools">✕</button>
      </div>

      <div class="cap-bar-box">
        <div class="cap-row">
          <span>Budget Cap: <strong>${formatMoney(budgetCap)}</strong></span>
          <div class="cap-pills">
            ${[300, 600, 1000]
              .map(
                (v) =>
                  `<button type="button" class="cap-pill${budgetCap === v ? ' is-active' : ''}" data-action="set-cap" data-value="${v}">${formatMoney(v)}</button>`,
              )
              .join('')}
          </div>
        </div>
        <div class="cap-track">
          <div class="cap-fill${overBudget ? ' is-over' : ''}" style="width:${capPct}%"></div>
        </div>
        <div class="cap-meta">
          <span>${capPct}% of budget used</span>
          <span>${overBudget ? `Over by ${formatMoneyExact(totalSpend - budgetCap)}` : `${formatMoneyExact(budgetCap - totalSpend)} remaining`}</span>
        </div>
      </div>

      <div class="budget-compare-grid">
        <div class="bc-cell is-real">
          <span>Real Savings vs 90d Street (${formatMoney(totalStreet)})</span>
          <strong>${formatMoneyExact(realSavings)}</strong>
        </div>
        <div class="bc-cell">
          <span>Headline MSRP Cut (${formatMoney(totalMsrp)})</span>
          <strong>${formatMoneyExact(headlineSavings)}</strong>
        </div>
      </div>

      ${
        savedDeals.length
          ? `<div class="dock-bag-list">
              ${savedDeals
                .map((deal) => {
                  return `
                    <div class="dock-bag-item">
                      <div class="dock-item-row">
                        <a href="#/deal/${encodeURIComponent(deal.id)}" class="dock-item-title">${escapeHtml(deal.title)}</a>
                        <span class="store-tag">${escapeHtml(deal.store)}</span>
                        <span class="dock-item-price">${formatMoney(deal.price)}</span>
                        <button type="button" class="btn-remove" data-action="toggle-shortlist" data-id="${escapeHtml(deal.id)}" aria-label="Remove">✕</button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : `<p class="dock-empty">Click <strong>+ Bag</strong> on any deal to track real vs. MSRP savings.</p>`
      }
    </div>

    <div class="tool-card calc-card">
      <p class="eyebrow">IS THIS DEAL REAL? CALCULATOR</p>
      <h2>Audit Any Black Friday Price</h2>
      <div class="calc-inputs">
        <label>
          <span>Sale $</span>
          <input id="calc-sale" type="number" min="0" step="1" value="${escapeHtml(calcInput.sale)}">
        </label>
        <label>
          <span>List MSRP $</span>
          <input id="calc-list" type="number" min="0" step="1" value="${escapeHtml(calcInput.list)}">
        </label>
        <label>
          <span>90d Street $</span>
          <input id="calc-street" type="number" min="0" step="1" value="${escapeHtml(calcInput.street)}">
        </label>
      </div>

      <div class="calc-output tone-box-${evalResult.meta.tone}">
        <div class="calc-out-top">
          <span class="verdict-pill tone-${evalResult.meta.tone}">${escapeHtml(evalResult.meta.short)}</span>
          <span class="calc-inflation">${evalResult.msrpInflationPct > 0 ? `MSRP inflated +${evalResult.msrpInflationPct}%` : 'Honest MSRP'}</span>
        </div>
        <p class="calc-advice">${escapeHtml(evalResult.advice)}</p>
      </div>
    </div>
  `;
}
