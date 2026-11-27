# PriceLedger — Black Friday 2026 Verified Deal Audit

[![Make.fun Competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Current Rank](https://make.fun/badge/black-friday-deal-finder-01/LoganZ2/priceledger-bf2026/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Current Reward](https://make.fun/badge/black-friday-deal-finder-01/LoganZ2/priceledger-bf2026/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

**PriceLedger** is a zero-dependency, offline-first static Black Friday 2026 deal finder and price-integrity ledger built for shoppers. Every listing was checked on Friday, November 27, 2026 (UTC) with its retailer, store link, live sale price, official MSRP, 90-day typical street price, verification source, purchase conditions, cross-store price comparisons, visual Price-Range Position Meter, and an honest deal-integrity verdict (`ALL-TIME LOW`, `REAL DEAL`, `SKIP · ROUTINE`, or `FAKE MSRP`).

Built for the [Make.fun Black Friday Deal Finder](https://make.fun/bounty/black-friday-deal-finder-01) bounty ([competition page](https://make.fun/c/black-friday-deal-finder-01)).

## Features
- **62 Verified Live Deals** across 6 categories (Audio, Laptops & Tech, TVs & Theater, Kitchen & Home, Gaming & LEGO, Smart Home & Travel) and 8 major US retailers (Amazon, Best Buy, Walmart, Target, Costco, Dell, B&H Photo, PlayStation Direct).
- **Visual Price-Range Position Meters** on every deal card plus an inline **SVG Price Reality Benchmark Chart** on every Deal Audit page comparing Sale Price, 90-Day Typical Street Price, competing stores, and Official MSRP.
- **Honest Fake-Discount Exposure** highlighting 14 explicitly flagged Routine Sale and Inflated MSRP listings alongside a one-click **Hide Fake Traps** filter.
- **27 Same-Product Cross-Store Price Comparisons** showing exact retailer price spreads and direct store links.
- **Interactive Shopper Tools Dock**: Budget Bag with configurable budget-cap progress bar (`Real Savings vs 90d Street` vs `Headline MSRP Cut`) and an interactive **"Is This Deal Real?" MSRP Inflation Calculator**.
- **Zero External Runtime Requests** — pure static HTML, CSS, and vanilla ES modules with lazy-loaded audit, comparison, and tools modules.

## Run Locally
```bash
node serve.ts
# Open http://localhost:8080
```

## Build Submission Dossier
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
