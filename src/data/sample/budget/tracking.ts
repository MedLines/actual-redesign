import type { CategoryBudget, StoredCategory } from '../document';

type TrackingCells = {
  budgeted: number;
  /** What was spent (negative) or received. */
  activity: number;
  balance: number;
  carryover: boolean;
};

export type TrackingSheet = ReadonlyMap<string, TrackingCells>;

type TrackingInput = {
  categories: readonly Pick<StoredCategory, 'id' | 'is_income'>[];
  budgets: Readonly<Record<string, CategoryBudget>>;
  activity: ReadonlyMap<string, number>;
};

/**
 * One month of a tracking budget. A balance goes to the next month only when it
 * rolls over, whether it is left or overspent. Follows Actual's
 * packages/loot-core/src/server/budget/tracking.ts.
 */
export function trackingSheet(
  { categories, budgets, activity }: TrackingInput,
  previous: TrackingSheet | null,
): TrackingSheet {
  return new Map(
    categories.map(({ id, is_income }) => {
      const { amount: budgeted = 0, carryover = false } = budgets[id] ?? {};
      const moved = activity.get(id) ?? 0;
      const before = previous?.get(id);
      const rolledOver = before?.carryover ? before.balance : 0;
      const balance = budgeted + (is_income ? -moved : moved) + rolledOver;
      return [id, { budgeted, activity: moved, balance, carryover }];
    }),
  );
}
