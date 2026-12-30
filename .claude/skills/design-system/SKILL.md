---
name: design-system
description: How the parts in src/design-system are organised and put together, and what to do when one is missing. Use before writing or changing any interface in this repo.
---

# Design system

Find the part in `src/design-system/INDEX.md`, look up its props in Storybook, then build from the nearest assembly below.

## Structure

- `primitives/`: one element or React Aria part each, in our look. The only place that may import React Aria or write a raw `<button>`, `<input>` or `<table>`.
- `composed/`: finished pieces with a fixed layout, used by several screens. They take plain props and never read budget data or an address.
- `internal/`: what parts share. Screens cannot import it.
- `theme.ts` names the values in `src/styles/tokens.css`. `motion.ts` holds every movement.
- Screens import from `@/design-system`. Parts import each other from their own file.

## Find a part

1. Read INDEX.md. Each line says what the part is for and when its neighbour fits better. Composed parts first.
2. With Storybook running, call `docs-list` once and `docs-show` for the parts you will use. Without it, read the props type at the top of the part's file.
3. Use only the props and values you find there. They are closed unions, so a wrong one is a type error.

## Conventions

- Space between things comes from `Stack`, `Inline` and `Grid`. Use `css()` in a screen only when those three cannot say it, and only for layout.
- `PageLayout` has a `header`, the cards, and a `side` column. On a phone the side goes on top of the cards.
- `useIsPhone`, `useHasSideColumn` and `useIsRoomy` tell a screen how much room there is. Do not write a media query for it.
- A card that holds rows is `<Card inset="list">`, any other is `<Card>`.
- Amounts are whole cents. `Amount` for an amount alone, `useFormat` for one inside a sentence. Never write a currency sign.
- The fields of a form stand in a `Grid`. On a phone, in a dialog with `phoneLook="page"`, they stand in `FieldRows`.
- `ReorderableList` is for a list whose only job is its order. `MovableRow` makes the rows of a `Table` or a `Sidebar` movable.
- One `variant="main"` button in view at a time. In a pop-up, a bar or a row you edit it is the last button, with `type="submit"` in a form, and Back, Cancel, Stop and Delete stand before it. On a page or a card that reads from the left it is the first, as the others are other ways to do the same.
- Every icon button has a `label`, which is also its tooltip.
- Links take `href`, and `LinkProvider` sends them through the router. Use `onPress` for what stays on the page.
- On a phone a `Dialog` and a `SidePanel` come up from the bottom by themselves. The actions of one row belong in a `Sheet` with an `ActionList` there, where a wide window has a `Menu`. Rows with columns do not change, so a phone shows an `ItemList` where a wide window shows a `Table`.
- A finger on a phone: a sheet is pulled down to close it, a toast is pushed away and a row is taken by its handle. They follow the finger with `followFinger` in `internal/movement`; a new gesture uses it too. The whole of a `ListItem` takes a press, so its `end` needs no link of its own.

## Columns of a table

A column takes a width by name, so columns line up from card to card. `src/design-system/internal/tableContext.ts` lists them with their sizes.

- Start with `picture` or `check`, then `name` or `text` for what the row is called, `bar`, then the figures: `amount`, or `amountNarrow` when there are four or more. `date`, `number` and `menu` are for what they say.
- Give one or two columns a growing width (`name`, `text`, `label`, `wide`, `equal`) and the rest a fixed one.
- Between the sidebar and a side column a table is about 620 wide in a window of 900 and 710 in one of 1440. Without a side column it has 1130 there. Count the fixed widths, with 12 between columns. What does not fit at 760 leaves the table there with `useIsRoomy`.
- A name goes in `<Text wrap="truncate">`, also inside a `TextLink`. Without it a long one covers the next column.
- `isScrollable` is for reports with a column for every month. It keeps the first column in place, so that must be the name, not a picture.

## Helpers that screens share

Not parts, but several screens use the same ones. They live in `src/features/shared`; look there before you write one.

- `useCategoryPicture`: the icon and hue of a category. `tagHue`: the hue of a tag.
- `useUndoToast`: says what was done, with Undo.
- `LoadProblem`: a card for data that did not load, with a button to try again.
- `NameDialog`: a dialog with one name to type.
- `useDayText`: a day in words. `transactionsPath`: the address of a list of transactions with filters.
- `renderFeature` from `@/testing/renderFeature`: a screen in a test, with the sample budget.

## When a part is missing

1. Try again with what exists: another prop, another part inside it, or two parts beside each other.
2. If it still does not fit, build the screen with the nearest part and say in your report what you missed, on which screen and why. Do not draw it yourself in `src/features`.
3. A new part or a new value in a union needs a yes from the maintainer first. It then comes with its stories, a line in INDEX.md and an export in `index.ts`. `src/design-system/index.test.ts` fails without them.

## Assemblies

Each one runs in Storybook under Start here, and its full code is in `src/design-system/assemblies.stories.tsx`. Copy from there. These are the outlines.

A list with a panel at the side, `ListWithPanel`:

```tsx
<PageLayout
  header={<PageHeader title={t('Budget')} beside={<MonthStrip … />} actions={<Button icon="plus">…</Button>} />}
  side={<Card><AmountSummary … /><Facts … /></Card>}
>
  <Table label={…} columns={columns}>
    <TableHeader title={…} cells={…} />
    <Card inset="list">
      <TableGroupHeader title={group.name} isOpen={isOpen} onToggle={…} cells={…} />
      {rows.map(row => <TableRow key={row.id} cells={{ name: <TextLink look="plain" onPress={…}><Text wrap="truncate">…</Text></TextLink>, … }} />)}
    </Card>
  </Table>
  <SidePanel title={…} isOpen={opened !== null} onOpenChange={close}>
    <AmountSummary … />
    <Facts … />
  </SidePanel>
</PageLayout>
```

A dialog with a form, `DialogWithForm`. Enter in a field sends it:

```tsx
<Dialog
  title={t('Add transaction')}
  size="medium"
  isOpen={isOpen}
  onOpenChange={setIsOpen}
  onSubmit={save}
  actions={
    <>
      <Button size="large" onPress={saveAndStay}>{t('Add another')}</Button>
      <Button variant="main" size="large" type="submit">{t('Add')}</Button>
    </>
  }
>
  <AmountField label={t('Amount')} look="large" value={amount} onChange={setAmount} />
  <Grid>
    <Autocomplete label={t('Payee')} … />
    <DateField label={t('Date')} … />
  </Grid>
  <TextField label={t('Notes')} … />
</Dialog>
```

A page on a phone, `PhonePage`:

```tsx
<AppFrame sidebar={<Sidebar … />} tabBar={<TabBar currentId="budget" items={tabs} onAdd={…} />}>
  <PageLayout header={<PageHeader title={…} actions={<IconButton icon="chevron-right" label={…} />} />}>
    <Card inset="list">
      <CardHeader title={group.name} amount={group.balance} onToggle={…} />
      <ItemList label={group.name}>
        {rows.map(row => <ListItem key={row.id} picture={<CategoryIcon … />} name={row.name} amount={row.balance} bar={<CategoryBar … />} onPress={…} />)}
      </ItemList>
    </Card>
  </PageLayout>
</AppFrame>
```

## Movement

Screens write none. `src/design-system/internal/movement` compares the page before a press with the page after it and moves what changed, from what the parts say about themselves: a row, a card, a column, a page.

- What a `Segmented` or a pair of arrows changes goes in `Switched`, with its place among the choices as `order`.
- Money that goes from one amount to another: give both `Amount`s a `place` and call `sendMoney`.
- Nothing moves on the first load or after a key: figures, bars, pop-ups and menus are there at once. People who ask their computer for less movement get a short fade and no movement. Nothing waits for a movement to end.
- One entrance at a time: a page or a pop-up comes in with its bars at full length. Bars grow only when a switch brings another chart, and move when their value changes.
- What someone can press takes touches on 44 by 44 on a phone. `Button`, `IconButton`, `PlainButton` and a `TextLink` with `look="plain"` or `isAlone` do; a new small control uses `touchTarget` or `fingerTarget`.
- A pop-up comes from the side of the press. Its size follows its content by itself: the title stays and the lower edge moves. Give what comes late its place from the start, or wait for it before you open the pop-up.
- Steps go in `Switched` with `axis="z"`. Details beside a list change in place: give a field that holds typed text the id of its thing as `key`.
- What a page shows until its data is there carries `data-waiting` (`Skeleton` does). The old page stays until that is gone, so the middle is never empty.
