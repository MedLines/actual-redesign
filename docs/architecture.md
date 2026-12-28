# Architecture

An unofficial redesign of [Actual Budget](https://actualbudget.org), built with the stack Actual itself uses: React 19, TypeScript, Vite, Emotion, React Aria Components, TanStack Query, React Router, i18next, Storybook, Oxlint, Oxfmt, Vitest and Playwright.

## Folders

```text
src/
  lib/             plain functions with no React: money, dates, sums typed in fields
  data/            the only door to budget data
    index.ts       the public surface: hooks, types and a few functions with no state
    BudgetSource.ts  what a source of budget data must be able to do
    source/        its methods, one file for each subject
    types/         accounts, transactions, categories… in the shapes of Actual's own API
    hooks/         what screens use: useBudgetMonth, useTransactions, …
    sample/        a source with a sample budget, kept in the browser
    actual/        budgets exported from Actual, read with Actual's own code
    rules/ conditions/ schedules/ reports/ import/ …
                   how money is worked out, with no React, for any source to use
    testing/       the tests that every source has to pass
  design-system/   how everything looks
    theme.ts       typed names for every colour, size, corner and shadow
    primitives/    one element or React Aria part in our look
    composed/      finished pieces made of primitives, used by several screens
    INDEX.md       every part in one line
  navigation/      the address of every page and of an open dialog
  features/        one folder per area: budget, transactions, schedules, reports, …
    shared/        what several areas use and the design system cannot know
  app/             the shell, routes, providers, app-wide state
```

## Rules

The type checker and lint check 1, 2, 4, 5, 7 and 10 as far as a program can, the length in 9, and the unions in 6. The rest is for whoever writes or reviews the change.

1. **Imports go one way:** `lib` → `data`, `design-system` and `navigation` → `features` → `app`. The three in the middle do not know each other. A feature does not import another feature's insides, only its `index.ts`. `features/shared` imports no other feature.
2. **Screens get data from `@/data` and nowhere else.** No screen imports `data/sample` or `data/actual`, reads storage or fetches.
3. **Data has Actual's shapes.** Amounts are whole cents (`12030` is 120.30). Dates are `2026-12-26`, months `2026-12`. Method names and entity fields match `@actual-app/api` where it has one. What it lacks is marked in `BudgetSource.ts`.
4. **Screens arrange, parts look.** A feature may use `css` from Emotion for layout only (grid, flex, gap, margin, width, position). Colour, type, padding of a control, corners, shadows and motion belong to `design-system`.
5. **No raw values.** Every colour, text size, corner, shadow, duration and space comes from `theme`. A name that does not exist is a type error.
6. **Parts have closed props.** `variant`, `tone` and `size` are unions. Parts take no `className` or `style` that could repaint them.
7. **All text goes through `t()`** with the English sentence as its key, as in Actual.
8. **Where you are is in the address:** the page, account, month, filters and the open dialog. Reload and Back work. Links use `paths`, dialogs `useDialog`, other choices `useAddressState`, all from `@/navigation`.
9. **Names say what a thing is.** No numbers, rounds or abbreviations in file, component or class names. One component per file, under about 250 lines. Split by meaning, not by size.
10. **Accessible by default:** React Aria for anything interactive, a visible label on every field (the one big amount at the top of a dialog, `AmountField look="large"`, has its label for screen readers only), 44 px targets on touch, less movement for people who asked for it.

## Adding a page

1. `src/navigation/paths.ts`: its address.
2. `src/features/<name>/`: the page, exported from the folder's `index.ts`. Start from an outline in the `design-system` skill.
3. `src/app/routes.tsx`: a route that loads it on demand.
4. For a place in the menu: `sidebar/sidebarPages.ts` and `sidebar/usePageNames.ts`, and `phone/useMoreRows.ts` for phones, all in `src/features/shell`. Search and Settings follow by themselves.
5. A test beside the page, with `renderFeature`.

## Adding a change to the data

1. `src/data/source/`: the method in the file of its subject, with the name `@actual-app/api` uses. Say so in its comment when Actual has none.
2. `src/data/sample/`: the same method for the sample budget. `store.update` keeps the step for Undo.
3. `src/data/hooks/actions.ts`: its name in the list, so screens get it from a hook.
4. A test in `src/data/sample`.
5. When it only reads, its name in `documentReads` in `src/data/actual/createActualBudgetSource.ts`.
6. When it changes something, how Actual saves it in `src/data/actual/writing/`. The screen shows the sample's answer at once and Actual's own code saves it after that. `openCheckedBudget` in the tests reads everything from Actual again after each change, after its undo and after its redo.

A budget from Actual is read whole into the same document the sample uses, so the lists work without more code. The numbers of a month come from Actual's sheet and are not worked out again. What only Actual can do, such as linking a bank, is refused in `src/features/shell/fromActual`, and a screen asks `useIsFromActual()` when it has to leave something out. It is open in one tab at a time: `openInOneTab.ts` holds it with a lock, and another tab can ask for it.
