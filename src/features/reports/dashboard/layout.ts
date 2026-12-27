import type { DashboardWidget } from '@/data';

export type Area = Pick<DashboardWidget, 'id' | 'x' | 'y' | 'width' | 'height'>;

const COLUMNS = 12;
const TALLEST = 4;
/** A quarter, a third, half, two thirds and all of the dashboard. */
const widths = [3, 4, 6, 8, 12] as const;

const touches = (a: Area, b: Area) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

const isFree = (area: Area, placed: readonly Area[]) =>
  !placed.some(other => touches(area, other));

/** From left to right and from top to bottom, as they are read. */
export function inReadingOrder<Item extends Area>(areas: readonly Item[]) {
  return areas.toSorted((a, b) => a.y - b.y || a.x - b.x);
}

/** The first free place of a card, looking from the top. */
function firstPlace(area: Area, placed: readonly Area[]): Area {
  for (let y = 0; ; y++) {
    for (let x = 0; x + area.width <= COLUMNS; x++) {
      const candidate = { ...area, x, y };
      if (isFree(candidate, placed)) return candidate;
    }
  }
}

/** Puts the cards in a row one after another, each in the first place it fits. */
export function flow(areas: readonly Area[]): Area[] {
  const placed: Area[] = [];
  for (const { id, x, y, width, height } of areas) {
    placed.push(
      firstPlace({ id, x, y, width: Math.min(width, COLUMNS), height }, placed),
    );
  }
  return placed;
}

/** Keeps one card where it was put, and moves the others out of its way. */
export function settle(areas: readonly Area[], keptId: string): Area[] {
  const kept = areas.find(({ id }) => id === keptId);
  if (!kept) return [...areas];
  const placed: Area[] = [
    { ...kept, x: Math.min(kept.x, COLUMNS - kept.width) },
  ];
  for (const area of inReadingOrder(areas.filter(({ id }) => id !== keptId))) {
    let next = area;
    while (!isFree(next, placed)) next = { ...next, y: next.y + 1 };
    placed.push(next);
  }
  // Closes the gaps, from the top down.
  const closed: Area[] = [];
  for (const area of inReadingOrder(placed)) {
    let next = area;
    while (next.y > 0 && isFree({ ...next, y: next.y - 1 }, closed)) {
      next = { ...next, y: next.y - 1 };
    }
    closed.push(next);
  }
  return closed;
}

export type ArrangeStep =
  | 'back'
  | 'forward'
  | 'narrower'
  | 'wider'
  | 'shorter'
  | 'taller';

/** What a card would become, or `null` when it cannot go further that way. */
export function arrange(
  areas: readonly Area[],
  id: string,
  step: ArrangeStep,
): Area[] | null {
  const ordered = inReadingOrder(areas);
  const index = ordered.findIndex(area => area.id === id);
  const area = ordered[index];
  if (!area) return null;

  if (step === 'back' || step === 'forward') {
    const other = index + (step === 'back' ? -1 : 1);
    if (other < 0 || other >= ordered.length) return null;
    return flow(ordered.toSpliced(index, 1).toSpliced(other, 0, area));
  }
  const resized = { ...area };
  if (step === 'narrower' || step === 'wider') {
    const width =
      step === 'wider'
        ? widths.find(value => value > area.width)
        : widths.findLast(value => value < area.width);
    if (width === undefined) return null;
    resized.width = width;
  } else {
    resized.height += step === 'taller' ? 1 : -1;
    if (resized.height < 1 || resized.height > TALLEST) return null;
  }
  return flow(ordered.with(index, resized));
}
