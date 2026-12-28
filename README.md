# Actual, redesigned

An unofficial redesign concept of [Actual Budget](https://actualbudget.org), the open source budgeting app. It covers the whole app: budget, accounts and transactions, reports, schedules, payees, rules, tags, bank sync and settings, on wide screens and on phones, in light and dark.

It is not made by or connected to the Actual team, and it is not a replacement for Actual. It runs on a sample budget. You can also open a copy of your own budget from Actual and look around in it, but not change it yet. **Keep using Actual for your real money.**

[Open the demo](https://actual-redesign.vercel.app)

![The budget page](docs/images/budget.webp)

|                                                               |                                                                              |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| ![An account with its transactions](docs/images/account.webp) | ![The reports](docs/images/reports.webp)                                     |
| ![The budget in the dark theme](docs/images/budget-dark.webp) | ![The budget, an account and the reports on a phone](docs/images/phone.webp) |

## Run it

You need Node 22 or 24.

```bash
corepack enable
yarn install
yarn start
```

Then open <http://localhost:4220>. `yarn storybook` shows every interface part at <http://localhost:6008>.

Two more budgets help when you check a change: add `?data=worst` to the address for long names and large amounts, or `?data=empty` for a new budget. The sample budget lives on one fixed day, December 26, 2026.

## What is real and what is not

Everything you do works on the sample budget and is kept in your browser: budgeting, transactions, splits, transfers, rules, schedules, reconciling, imports, reports and undo. The rules for money follow Actual's.

These parts only act as if:

- **Banks, the server, sync, encryption and sign-in.** The screens and their steps are there, with nothing behind them.
- **Import from YNAB** was only tested on made-up files. Files from a bank (CSV, QIF, OFX, CAMT and Excel) are read for real.

## Open your own budget from Actual

1. In Actual, open Settings and press Export data. That saves a zip.
2. Here, choose Open your Actual budget from the menu under the name of the budget, and choose the zip.

Actual's own code, [`@actual-app/api`](https://www.npmjs.com/package/@actual-app/api), reads the file in your browser and works out the numbers of each month in the budget. Account balances and reports are worked out by this app from the same transactions. The file is never uploaded: the app has no server, and a browser test checks that no request leaves the page. You look at a copy, so your budget in Actual stays as it is. Back to the sample and Remove it are one press each.

It is read only for now. Links to banks, goal templates other than an amount to save up to, and report cards that this app has no page for do not come along. The dialog says what was left out.

## How it is built

The stack is the one Actual uses: React, TypeScript, Vite, Emotion, React Aria Components, TanStack Query and React Router.

- `src/data` is the only door to budget data. Screens use its hooks and know nothing about where the data comes from. `src/data/sample` is the sample budget and `src/data/actual` a budget that came from Actual. `src/app/openBudgetSource.ts` puts them together.
- `src/design-system` holds every part and every colour, size and space. `INDEX.md` there lists the parts in one line each.
- `src/features` holds the pages, one folder for each area.

[docs/architecture.md](docs/architecture.md) has the rules in full, and [AGENTS.md](AGENTS.md) is for coding agents.

## Checks

```bash
yarn typecheck
yarn lint
yarn test
yarn e2e
```

`yarn e2e` opens every page and every story in a browser, looks for accessibility problems and tries the main flows. Run `yarn playwright install chromium webkit` once before it: the pages are also checked in WebKit, the engine of Safari.

## Licence

[MIT](LICENSE). Parts of the money logic are ported from Actual, which is MIT too. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) has the details.
