import { byMonth, type Purchase } from './purchases';
import { type ChartScale, scaleWithCuts } from './scaleWithCuts';

import { sum } from '@/lib/money';
import { addMonths, monthsFrom } from '@/lib/months';

const MONTHS_SHOWN = 12;

export type MonthTotal = { month: string; spent: number };

export type UsualMonth = {
  /** From the first month with spending, the chosen one last. */
  months: MonthTotal[];
  scale: ChartScale;
  /** The average of the months before, without one that is far above the rest. */
  usual: number;
  /** The month that cost the most. */
  highest: string | null;
};

export function usualMonth(
  month: string,
  purchases: readonly Purchase[],
): UsualMonth {
  const totals = byMonth(purchases);
  const all = monthsFrom(addMonths(month, 1 - MONTHS_SHOWN), month).map(
    shown => ({ month: shown, spent: totals.get(shown) ?? 0 }),
  );
  const first = all.findIndex(({ spent }) => spent !== 0);
  const months = first < 0 ? all.slice(-1) : all.slice(first);

  const scale = scaleWithCuts(
    months.map(({ spent }) => spent),
    { most: 1, times: 3 },
  );
  const ordinary = months
    .slice(0, -1)
    .map(({ spent }) => spent)
    .filter(spent => spent !== 0 && spent < scale.cutFrom);
  const highest = months.toSorted((a, b) => b.spent - a.spent)[0];

  return {
    months,
    scale,
    usual: ordinary.length > 0 ? sum(ordinary) / ordinary.length : 0,
    highest: highest?.month ?? null,
  };
}
