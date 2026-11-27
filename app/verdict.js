// Pricing math, deal-integrity rubric metadata, cross-store spread, and audit calculator logic.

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
    short: 'REAL DEAL',
    rank: 3,
    tone: 'teal',
    explainer: 'Substantial Black Friday discount meaningfully below typical everyday street pricing.',
  },
  'routine-sale': {
    label: 'Skip — Routine Sale',
    short: 'SKIP · ROUTINE',
    rank: 2,
    tone: 'amber',
    explainer: 'Real live sale price, but repeats frequently outside Black Friday — buy only if needed now.',
  },
  'inflated-msrp': {
    label: 'Fake MSRP Trap',
    short: 'FAKE MSRP',
    rank: 1,
    tone: 'crimson',
    explainer: 'Headline "% off" uses a rarely-charged MSRP; judge this deal strictly against its typical street price.',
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

export function calcStoreSpread(deal) {
  if (!Array.isArray(deal.offers) || deal.offers.length < 2) return 0;
  const prices = deal.offers.map((o) => o.price);
  return Number((Math.max(...prices) - Math.min(...prices)).toFixed(2));
}

export function calcPricePositions(price, street, was) {
  const ceiling = Math.max(was || 1, street || 1, price || 1);
  const salePct = Math.max(6, Math.min(92, Math.round((price / ceiling) * 100)));
  const streetPct = Math.max(salePct, Math.min(96, Math.round((street / ceiling) * 100)));
  return { salePct, streetPct };
}

export function evaluateCustomDeal(salePrice, listPrice, streetPrice) {
  const sale = Math.max(0, Number(salePrice) || 0);
  const list = Math.max(sale, Number(listPrice) || 0);
  const street = Math.max(0, Number(streetPrice) || 0);
  const headlinePct = calcDiscountPct(sale, list);
  const realPct = calcRealDiscountPct(sale, street);
  const realSave = calcRealSavings(sale, street);
  const msrpInflationPct = street > 0 && list > street ? Math.round(((list - street) / street) * 100) : 0;

  let verdictKey = 'routine-sale';
  let advice = 'Routine price — skip Black Friday urgency unless you need it today.';
  if (msrpInflationPct >= 30 && headlinePct - realPct >= 15) {
    verdictKey = 'inflated-msrp';
    advice = `Headline -${headlinePct}% relies on a +${msrpInflationPct}% inflated MSRP. Real savings vs street: ${formatMoney(realSave)} (-${realPct}%).`;
  } else if (realPct >= 22) {
    verdictKey = 'all-time-low';
    advice = `Genuine steep drop: ${formatMoney(realSave)} (-${realPct}%) below typical 90-day street price. Strong buy.`;
  } else if (realPct >= 10) {
    verdictKey = 'strong-deal';
    advice = `Real discount of ${formatMoney(realSave)} (-${realPct}%) under everyday street price. Worth buying.`;
  }

  return {
    sale,
    list,
    street,
    headlinePct,
    realPct,
    realSave,
    msrpInflationPct,
    verdictKey,
    meta: VERDICT_META[verdictKey],
    advice,
  };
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
  let realPctSum = 0;
  let verifiedCount = 0;
  const stores = new Set();

  for (const deal of deals) {
    stores.add(deal.store);
    if (deal.offers && deal.offers.length > 1) {
      multiStoreCount += 1;
      for (const offer of deal.offers) stores.add(offer.store);
    }
    if (deal.verdict === 'all-time-low') {
      allTimeLows += 1;
      verifiedCount += 1;
      realPctSum += calcRealDiscountPct(deal.price, deal.street);
    } else if (deal.verdict === 'strong-deal') {
      strongDeals += 1;
      verifiedCount += 1;
      realPctSum += calcRealDiscountPct(deal.price, deal.street);
    } else {
      cautionCount += 1;
    }
  }

  return {
    total: deals.length,
    allTimeLows,
    strongDeals,
    cautionCount,
    multiStoreCount,
    storeCount: stores.size,
    avgRealPct: verifiedCount ? Math.round(realPctSum / verifiedCount) : 0,
  };
}
