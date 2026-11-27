// Search, multi-facet filtering (category, store, discount, price cap, integrity),
// sorting, and URL hash query sync for PriceLedger.

import {
  VERDICT_META,
  calcDiscountPct,
  calcRealSavings,
  calcStoreSpread,
  isVerifiedGoodDeal,
} from './verdict.js';

export const DEFAULT_FILTERS = {
  q: '',
  cat: 'All',
  store: 'All',
  min: 0,
  maxPrice: 0,      // 0 = any price
  integrity: 'all', // 'all' | 'lows' | 'verified' | 'caution' | 'compare'
  sort: 'verdict',  // 'verdict' | 'real-savings' | 'discount' | 'price-asc' | 'spread'
};

export function getCategories(deals) {
  const counts = new Map();
  for (const deal of deals) {
    counts.set(deal.category, (counts.get(deal.category) || 0) + 1);
  }
  return [
    { name: 'All', count: deals.length },
    ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
  ];
}

export function getStores(deals) {
  const counts = new Map();
  for (const deal of deals) {
    const seen = new Set([deal.store]);
    if (Array.isArray(deal.offers)) {
      for (const o of deal.offers) seen.add(o.store);
    }
    for (const s of seen) {
      counts.set(s, (counts.get(s) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
}

export function filterDeals(deals, state) {
  const query = (state.q || '').trim().toLowerCase();

  return deals.filter((deal) => {
    if (state.cat !== 'All' && deal.category !== state.cat) return false;

    if (state.store !== 'All') {
      const hasPrimary = deal.store === state.store;
      const hasOffer = Array.isArray(deal.offers) && deal.offers.some((o) => o.store === state.store);
      if (!hasPrimary && !hasOffer) return false;
    }

    const discountPct = calcDiscountPct(deal.price, deal.was);
    if (state.min > 0 && discountPct < state.min) return false;
    if (state.maxPrice > 0 && deal.price > state.maxPrice) return false;

    if (state.integrity === 'lows' && deal.verdict !== 'all-time-low') return false;
    if (state.integrity === 'verified' && !isVerifiedGoodDeal(deal)) return false;
    if (state.integrity === 'caution' && isVerifiedGoodDeal(deal)) return false;
    if (state.integrity === 'compare' && !(deal.offers && deal.offers.length > 1)) return false;

    if (query) {
      const haystack = [
        deal.title,
        deal.brand,
        deal.store,
        deal.category,
        deal.evidence,
        deal.condition,
        deal.source,
        ...(deal.offers ? deal.offers.map((o) => o.store) : []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

export function sortDeals(deals, sortBy) {
  const copy = [...deals];
  copy.sort((a, b) => {
    if (sortBy === 'discount') {
      return calcDiscountPct(b.price, b.was) - calcDiscountPct(a.price, a.was) || b.price - a.price;
    }
    if (sortBy === 'real-savings') {
      return calcRealSavings(b.price, b.street) - calcRealSavings(a.price, a.street);
    }
    if (sortBy === 'spread') {
      return calcStoreSpread(b) - calcStoreSpread(a) || calcRealSavings(b.price, b.street) - calcRealSavings(a.price, a.street);
    }
    if (sortBy === 'price-asc') {
      return a.price - b.price;
    }
    const rankDiff = VERDICT_META[b.verdict].rank - VERDICT_META[a.verdict].rank;
    if (rankDiff !== 0) return rankDiff;
    const realDiff = calcRealSavings(b.price, b.street) - calcRealSavings(a.price, a.street);
    if (realDiff !== 0) return realDiff;
    return calcDiscountPct(b.price, b.was) - calcDiscountPct(a.price, a.was);
  });
  return copy;
}

export function parseHashQuery(hash) {
  const idx = hash.indexOf('?');
  if (idx === -1) return { filters: { ...DEFAULT_FILTERS }, showTools: false };
  const params = new URLSearchParams(hash.slice(idx + 1));
  const minVal = Number(params.get('min') || 0);
  const maxVal = Number(params.get('max') || 0);
  return {
    filters: {
      q: params.get('q') || '',
      cat: params.get('cat') || 'All',
      store: params.get('store') || 'All',
      min: Number.isFinite(minVal) ? minVal : 0,
      maxPrice: Number.isFinite(maxVal) ? maxVal : 0,
      integrity: params.get('integrity') || 'all',
      sort: params.get('sort') || 'verdict',
    },
    showTools: params.get('tools') === 'open' || params.get('shortlist') === 'open',
  };
}

export function hasActiveFilters(state) {
  return Boolean(
    state.q.trim() ||
    state.cat !== 'All' ||
    state.store !== 'All' ||
    state.min > 0 ||
    state.maxPrice > 0 ||
    state.integrity !== 'all'
  );
}
