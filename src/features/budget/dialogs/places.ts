import type { TFunction } from 'i18next';

import { visibleExpenseCategories } from '../shared/budgetMonth';

import type { PlaceWithAmount } from './PlaceDialog';

import { type EnvelopeBudgetMonth, TO_BUDGET } from '@/data';

export function toBudgetPlace(
  { toBudget }: EnvelopeBudgetMonth,
  t: TFunction,
): PlaceWithAmount {
  return { id: TO_BUDGET, name: t('To Budget'), amount: toBudget };
}

/** Every category with what it has left, without the one it is about. */
export function categoryPlaces(
  budget: EnvelopeBudgetMonth,
  exceptId?: string,
): PlaceWithAmount[] {
  return visibleExpenseCategories(budget)
    .filter(({ id }) => id !== exceptId)
    .map(({ id, name, balance }) => ({ id, name, amount: balance }));
}

export function hasMoney({ amount }: PlaceWithAmount): boolean {
  return amount > 0;
}

/** What needs money most comes first. */
export function overspentFirst(
  places: readonly PlaceWithAmount[],
): PlaceWithAmount[] {
  return [
    ...places.filter(({ amount }) => amount < 0),
    ...places.filter(({ amount }) => amount >= 0),
  ];
}
