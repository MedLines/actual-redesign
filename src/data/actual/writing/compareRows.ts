type Row = { id: string };

export type RowChanges<Item extends Row> = {
  added: Item[];
  /** Only the fields that changed. */
  updated: (Row & Partial<Item>)[];
  deleted: Row[];
};

function changedFields<Item extends Row>(
  before: Item,
  after: Item,
): Partial<Item> {
  const names = Object.keys(after) as (keyof Item)[];
  const changed = names.filter(name => before[name] !== after[name]);
  return Object.fromEntries(
    changed.map(name => [name, after[name]]),
  ) as Partial<Item>;
}

/** What makes one list of rows into the other, whatever their order. */
export function compareRows<Item extends Row>(
  before: readonly Item[],
  after: readonly Item[],
): RowChanges<Item> {
  const changes: RowChanges<Item> = { added: [], updated: [], deleted: [] };
  if (before === after) return changes;
  const old = new Map(before.map(row => [row.id, row]));
  for (const row of after) {
    const previous = old.get(row.id);
    old.delete(row.id);
    if (!previous) changes.added.push(row);
    else if (previous !== row) {
      const fields = changedFields(previous, row);
      if (Object.keys(fields).length > 0) {
        changes.updated.push({ ...fields, id: row.id });
      }
    }
  }
  changes.deleted = [...old.keys()].map(id => ({ id }));
  return changes;
}

export function hasChanges<Item extends Row>(
  changes: RowChanges<Item>,
): boolean {
  return Object.values(changes).some(rows => rows.length > 0);
}
