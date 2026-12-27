import type { CategoryGroup } from '@/data';

/** Longer than a dialog and a panel need to close. */
const GIVE_UP_AFTER = 1000;

/** What stands next to a group or category, and gets the focus once it is gone. */
export function neighborOf(
  id: string,
  groups: readonly CategoryGroup[],
): string | null {
  const group = groups.find(({ categories }) =>
    categories.some(category => category.id === id),
  );
  const siblings = group ? group.categories : groups;
  const position = siblings.findIndex(sibling => sibling.id === id);
  const next = siblings[position + 1] ?? siblings[position - 1];
  return next?.id ?? group?.id ?? null;
}

/** Puts the focus on a row, once nothing lies over the page anymore. */
export function focusRow(id: string | null): void {
  const start = performance.now();
  const tryFocus = () => {
    if (document.querySelector('[role=dialog]')) {
      if (performance.now() - start < GIVE_UP_AFTER) {
        requestAnimationFrame(tryFocus);
      }
      return;
    }
    if (document.activeElement !== document.body) return;
    const row = id && document.querySelector(`[data-movable-id="${id}"]`);
    (row || document.querySelector('main'))
      ?.querySelector<HTMLElement>('button')
      ?.focus();
  };
  requestAnimationFrame(tryFocus);
}
