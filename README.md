[![Bounty](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node 22](https://img.shields.io/badge/node-22-green.svg)](https://nodejs.org/)

# HomeLedger — Household Budget Planner

A working household budget site that runs offline in a web browser, on desktop
and on a phone, from its own static files. Built for the
[make.fun Household Budget Site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).

The Alvarez household — 4 people, one shared ledger. Every number on every
screen is live: add a transaction and the dashboard, budgets, reports and goals
all move.

## Screens (7, all working)

- **Dashboard** — November 2026 at a glance: income $5,518.70, spending
  $4,061.95, saved $1,456.75 (26.4% savings rate), spending donut, budget bars.
- **Transactions** — 183 seed transactions, Jun–Nov 2026, with filters
  (month / category / member / search), add and delete.
- **Budgets** — 14 editable category budgets, 50/30/20 check, per-category
  remaining amounts.
- **Reports** — monthly reports with charts, budget-vs-actual, biggest spends
  and automatic insights.
- **Goals** — 4 savings goals, add money, create a goal.
- **Household** — 4 members, per-member spending, 10 bills with working
  autopay toggles.
- **Tools** — export JSON/CSV, import JSON, reset to sample data. All state
  persists in localStorage.

## Run it

```sh
node serve.ts            # serves app/ on http://localhost:8080/
```

No build step, no network requests, no dependencies — plain static files
under `app/` plus hand-rolled SVG charts.

## Entry point

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into the output directory and writes `/output/dossier.json` with
`buildDossier` from `vendor/makefun-frontend.ts`:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/hl-out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
