// Pricing math, deal-integrity rubric metadata, and summary statistics for PriceLedger.

export const VERDICT_META = {
  'all-time-low': {
    label: 'All-Time Low',
    short: 'ALL-TIME LOW',
    rank: 4,
    tone: 'emerald',
    explainer: 'Verified lowest recorded street price — beats both MSRP and normal 90-day sale floors.',
  },
  'strong-deal': {
    label: 'Strong Deal',
    short: 'STRONG DEAL',
    rank: 3,
    tone: 'teal',
    explainer: 'Substantial Black Friday discount meaningfully below typical everyday street pricing.',
  },
  'routine-sale': {
    label: 'Routine Sale',
    short: 'ROUTINE SALE',
    rank: 2,
    tone: 'amber',
    explainer: 'Real live sale price, but repeats frequently outside Black Friday — buy only if needed now.',
  },
  'inflated-msrp': {
    label: 'Inflated MSRP',
    short: 'MSRP CAUTION',
    rank: 1,
    tone: 'crimson',
    explainer: 'Headline "% off" uses a rarely-charged MSRP; judge this deal against its typical street price.',
  },
};

export function formatMoney(amount) {
  const num = Number(amount);
  const decimals = Number.isInteger(num) ? 0 : 2;
  return '$' + num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatMoneyExact(amount) {
  return '$' + Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function calcDiscountPct(price, was) {
  if (!was || was <= price) return 0;
  return Math.round(((was - price) / was) * 100);
}

export function calcSavings(price, was) {
  return Math.max(0, Number((was - price).toFixed(2)));
}

export function calcRealSavings(price, street) {
  return Math.max(0, Number((street - price).toFixed(2)));
}

export function calcRealDiscountPct(price, street) {
  if (!street || street <= price) return 0;
  return Math.round(((street - price) / street) * 100);
}

export function formatUtcShort(iso) {
  if (!iso) return '';
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return iso;
  return `Nov ${Number(m[3])}, ${m[1]} · ${m[4]}:${m[5]} UTC`;
}

export function isVerifiedGoodDeal(deal) {
  return deal.verdict === 'all-time-low' || deal.verdict === 'strong-deal';
}

export function summarizeLedger(deals) {
  let allTimeLows = 0;
  let strongDeals = 0;
  let cautionCount = 0;
  let multiStoreCount = 0;
  const stores = new Set();

  for (const deal of deals) {
    stores.add(deal.store);
    if (deal.offers && deal.offers.length > 1) {
      multiStoreCount += 1;
      for (const offer of deal.offers) stores.add(offer.store);
    }
    if (deal.verdict === 'all-time-low') allTimeLows += 1;
    else if (deal.verdict === 'strong-deal') strongDeals += 1;
    else cautionCount += 1;
  }

  return {
    total: deals.length,
    allTimeLows,
    strongDeals,
    cautionCount,
    multiStoreCount,
    storeCount: stores.size,
  };
}
