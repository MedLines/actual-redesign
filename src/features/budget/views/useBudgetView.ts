import { useState } from 'react';

import {
  expenseCategories,
  visibleExpenseCategories,
} from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';

import { type BudgetView, budgetViews, idsInView } from './budgetViews';

import type { BudgetMonth } from '@/data';
import { useAddressState } from '@/navigation';

const idsOf = (items: readonly { id: string }[]) => items.map(({ id }) => id);

/** Which part of the budget shows. It is in the address. */
export function useBudgetView(budget: BudgetMonth) {
  const [address, setAddress] = useAddressState('view');
  const { showsHidden } = useFolding();
  const view = budgetViews.find(known => known === address) ?? null;

  // What someone puts right, or adds here, stays in sight until they leave, or the row would go while they work in it.
  const key = `${view}/${budget.month}`;
  const all = idsOf(expenseCategories(budget));
  const [kept, setKept] = useState({ key, ids: [] as string[], known: all });
  const isSame = kept.key === key;
  const before = isSame ? kept.ids : [];
  const known = isSame ? kept.known : all;
  const isNew = (id: string) => !known.includes(id);
  const added = view
    ? [...idsInView(budget, view), ...all.filter(isNew)].filter(
        (id, index, found) =>
          !before.includes(id) && found.indexOf(id) === index,
      )
    : [];
  const ids = [...before, ...added];
  if (!isSame || added.length > 0) setKept({ key, ids, known });

  // One that was hidden or deleted since has no row any more.
  const visible = new Set(
    showsHidden ? all : idsOf(visibleExpenseCategories(budget)),
  );
  return {
    view,
    /** The categories that show, when a view is on. */
    ids: new Set(ids.filter(id => visible.has(id))),
    setView: (next: BudgetView | null) => setAddress(next, { isStep: true }),
  };
}
