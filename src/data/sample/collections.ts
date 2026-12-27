import { BudgetSourceError } from '../BudgetSourceError';

type Identified = { id: string };

/** A random id that also works on pages served without https. */
export function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function findById<Item extends Identified>(
  items: readonly Item[],
  id: string,
): Item {
  const item = items.find(candidate => candidate.id === id);
  if (!item) {
    throw new BudgetSourceError('not-found', `Nothing has the id ${id}`);
  }
  return item;
}

export function updateById<Item extends Identified>(
  items: readonly Item[],
  id: string,
  fields: Partial<Item>,
): Item[] {
  findById(items, id);
  return items.map(item => (item.id === id ? { ...item, ...fields } : item));
}

export function removeById<Item extends Identified>(
  items: readonly Item[],
  id: string,
): Item[] {
  findById(items, id);
  return items.filter(item => item.id !== id);
}

/** Puts an item before another one, or last when `targetId` is `null`. */
export function moveBefore<Item extends Identified>(
  items: readonly Item[],
  id: string,
  targetId: string | null,
): Item[] {
  if (id === targetId) return [...items];
  const moved = findById(items, id);
  const others = items.filter(item => item.id !== id);
  const index =
    targetId === null
      ? others.length
      : others.indexOf(findById(others, targetId));
  return others.toSpliced(index, 0, moved);
}

/** Whether a name is used, whatever its case. */
function isTaken(
  name: string,
  others: readonly { name: string | null }[],
): boolean {
  return others.some(other => other.name?.toLowerCase() === name.toLowerCase());
}

/** Adds a number to a name that is already used. */
export function uniqueName(
  name: string,
  others: readonly { name: string | null }[],
): string {
  let unique = name;
  for (let count = 1; isTaken(unique, others); count++) {
    unique = `${name} (${count})`;
  }
  return unique;
}

/** Refuses a name that is empty or already used, whatever its case. */
export function requireFreeName(
  name: string,
  others: readonly { name: string | null }[],
  label: string,
): string {
  const trimmed = name.trim();
  if (trimmed === '') {
    throw new BudgetSourceError('invalid-value', `A ${label} needs a name`);
  }
  if (isTaken(trimmed, others)) {
    throw new BudgetSourceError(
      'duplicate-name',
      `There already is a ${label} called ${trimmed}`,
    );
  }
  return trimmed;
}
