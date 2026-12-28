import { budgetTableOf } from '../../sample/budget/activity';
import type { BudgetDocument } from '../../sample/document';
import type { BudgetedAmount, Engine } from '../engine';

function changedAmounts(
  before: BudgetDocument,
  after: BudgetDocument,
): BudgetedAmount[] {
  const old = budgetTableOf(before);
  const now = budgetTableOf(after);
  const months = new Set([...Object.keys(old), ...Object.keys(now)]);
  return [...months].flatMap(month => {
    const ids = { ...old[month], ...now[month] };
    return Object.keys(ids).flatMap(category => {
      const amount = now[month]?.[category]?.amount ?? 0;
      const wasSame = amount === (old[month]?.[category]?.amount ?? 0);
      return wasSame ? [] : [{ month, category, amount }];
    });
  });
}

/** Gives the engine every planned amount that is another one in `after`. */
export async function writeAmounts(
  engine: Engine,
  before: BudgetDocument,
  after: BudgetDocument,
): Promise<void> {
  const amounts = changedAmounts(before, after);
  if (amounts.length > 0) await engine.setBudgetAmounts(amounts);
}
