# Working in this repo

Read `docs/architecture.md` first. It is short, and says which of its rules lint checks.

- `yarn start` runs the app on port 4220, `yarn storybook` the parts on port 6008.
- Before handing work back: `yarn typecheck`, `yarn lint` and the tests for what you changed.
- A new page or a new change to the data: the steps are at the end of `docs/architecture.md`.
- Behaviour follows Actual Budget: the same features, words and rules for money. Don't add features, numbers or controls nobody asked for.

## Design system

Storybook is the closed list of interface parts. Run `yarn storybook`; the `design-system-storybook` MCP server in `.mcp.json` reads it. It uses port 6008, so with two checkouts it shows the one whose Storybook runs there. Stop that one first, or read the part's file.

- **Find the part** in `src/design-system/INDEX.md`, one line for each with when to use its neighbour. Everything is imported from `@/design-system`.
- **Read the `design-system` skill** before writing or changing interface: how the parts are organised, how they go together, and three whole pages to start from.
- **Before writing interface**, call `docs-list` once, then `docs-show` only for the parts you will use. Use only the props and values it documents.
- **When a part is missing**, combine existing ones. If that does not work, say in your report what was missing and where. Don't add a file to `src/design-system` or draw the part in a screen without a yes. A new part comes with stories, a line in INDEX.md and an export, or its test fails.
- **Screens arrange, parts look.** In `src/features` and `src/app`, `css()` holds layout only and every space comes from `theme.space`.
- **Interface text** goes through `t()` with the English sentence as its key, `{{name}}` for values, and no text in props without it.
- **The gate:** `yarn lint` runs our rules in `lint/` and Oxlint. Each message says what to do instead. A hook runs it on every file an agent changes with its edit tools. Files written from a shell need `yarn lint` by hand. There is no baseline, so don't add exceptions: a disabled rule needs a reason after `--`.
- **The visual check:** look at the page at 390 and at 1440 wide, in the light and a dark theme, or report it as unverified.
