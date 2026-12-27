import { useRef } from 'react';

type RangeSelection = {
  state: 'none' | 'some' | 'all';
  toggle: (id: string, isSelected: boolean, isRange: boolean) => void;
  toggleAll: (isSelected: boolean) => void;
};

/**
 * Which rows of a `Table` are picked. With shift, everything between the last
 * pick and this one follows along. `ids` are the rows in the order they show.
 */
export function useRangeSelection(
  ids: readonly string[],
  selected: ReadonlySet<string>,
  onChange: (selected: Set<string>) => void,
): RangeSelection {
  const lastId = useRef<string | null>(null);

  const toggle = (id: string, isSelected: boolean, isRange: boolean) => {
    const from = lastId.current === null ? -1 : ids.indexOf(lastId.current);
    const to = ids.indexOf(id);
    const changed =
      isRange && from !== -1
        ? ids.slice(Math.min(from, to), Math.max(from, to) + 1)
        : [id];
    lastId.current = id;
    const next = new Set(selected);
    for (const each of changed) {
      if (isSelected) next.add(each);
      else next.delete(each);
    }
    onChange(next);
  };

  const picked = ids.filter(id => selected.has(id)).length;
  return {
    state: picked === 0 ? 'none' : picked === ids.length ? 'all' : 'some',
    toggle,
    toggleAll: isSelected => onChange(new Set(isSelected ? ids : [])),
  };
}
