# PriceLedger — Black Friday 2026 Deal Audit

[![Make.fun Competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Current Rank](https://make.fun/badge/black-friday-deal-finder-01/LoganZ2/priceledger-bf2026/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Current Reward](https://make.fun/badge/black-friday-deal-finder-01/LoganZ2/priceledger-bf2026/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

**PriceLedger** is a zero-dependency, offline-first static Black Friday 2026 deal finder and price-integrity ledger built for shoppers. Every listing was checked on Friday, November 27, 2026 (UTC) with its retailer, store link, live sale price, usual/MSRP price, estimated typical street price, verification source, purchase conditions, cross-store price comparison, and an honest deal-integrity verdict (`All-Time Low`, `Strong Deal`, `Routine Sale`, or `Inflated MSRP`).

Built for the [Make.fun Black Friday Deal Finder](https://make.fun/c/black-friday-deal-finder-01) competition.

## Features
- **38 Verified Live Deals** across 6 categories (Audio, Laptops & Computing, TVs & Home Theater, Kitchen & Home, Gaming & LEGO, Smart Home & Travel) and 7 retailers.
- **Honest Deal Integrity Verdicts** separating verified all-time lows from routine markdowns and inflated-MSRP list prices.
- **Same-Product Cross-Store Comparison** across 18 flagship items (Amazon, Best Buy, Walmart, Target, B&H Photo, Dell, PlayStation Direct).
- **Instant Multi-Facet Filtering & Sorting** by keyword, category, store, minimum discount, verdict integrity, and multi-store availability.
- **Personal Shortlist & Real-Savings Budget Drawer** comparing real street-price savings against headline MSRP savings.
- **Zero External Runtime Requests** — pure static HTML, CSS, and vanilla ES modules with lazy-loaded detail and shortlist modules.

## Run Locally
```bash
node serve.ts
# Open http://localhost:8080
```

## Build Submission Dossier
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
