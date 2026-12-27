const ROWS = 'main [role="row"], main li';
/** Long enough for a menu or a dialog to be gone. */
const CLOSING_TIME = 300;

const rowsOnPage = () => [...document.querySelectorAll<HTMLElement>(ROWS)];

/**
 * Runs a change that can take its row off the page. When the focus goes with
 * it, the row that stands there now gets it, so the keyboard stays in place.
 */
export async function keepFocus<Result>(
  change: () => Promise<Result>,
): Promise<Result> {
  const openedMenu = document.querySelector('main [aria-expanded="true"]');
  const row = (openedMenu ?? document.activeElement)?.closest(ROWS);
  const position = rowsOnPage().findIndex(other => other === row);
  const result = await change();
  setTimeout(() => {
    if (document.activeElement !== document.body) return;
    const rows = rowsOnPage();
    const next = rows[Math.min(position, rows.length - 1)];
    const target =
      next?.querySelector<HTMLElement>('button, a') ??
      document.querySelector<HTMLElement>('main button');
    target?.focus({ preventScroll: next === undefined });
  }, CLOSING_TIME);
  return result;
}
