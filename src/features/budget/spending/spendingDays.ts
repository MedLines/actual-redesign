import { type Purchase, totalOf } from './purchases';
import { type ChartScale, scaleWithCuts } from './scaleWithCuts';

import type { UpcomingTransaction } from '@/data';
import { groupBy } from '@/lib/collections';
import { daysFrom } from '@/lib/dates';
import { sum } from '@/lib/money';
import { monthEnd, monthStart } from '@/lib/months';

/** Closer than this, the amounts above two columns run into each other. */
const DAYS_BETWEEN_AMOUNTS = 4;

export type SpendingDay = {
  day: string;
  /** Negative when more came back than went out. */
  spent: number;
  /** Bills still to be paid that day. */
  due: number;
  /** Who got or gave back the most, or who the bill is from. */
  payeeId: string | null;
  paymentCount: number;
};

export type SpendingDays = {
  days: SpendingDay[];
  scale: ChartScale;
  /** What an ordinary day costs, without the days that are cut short. */
  usual: number;
  highest: SpendingDay | null;
  /** The days whose amount stands above their column. */
  labelled: ReadonlySet<string>;
  moneyBack: number;
  hasBills: boolean;
};

/** The amount a day's column stands for. */
export function sizeOf({ spent, due }: SpendingDay): number {
  return Math.abs(spent || due);
}

function dayOf(
  day: string,
  purchases: readonly Purchase[],
  bills: readonly UpcomingTransaction[],
): SpendingDay {
  const spent = totalOf(purchases);
  const ranked = purchases.toSorted((a, b) => b.amount - a.amount);
  const leading = spent < 0 ? ranked.at(-1) : ranked[0];
  return {
    day,
    spent,
    due: 0 - sum(bills.map(({ amount }) => Math.min(0, amount))),
    payeeId: leading ? leading.payeeId : (bills[0]?.payee ?? null),
    paymentCount: purchases.length,
  };
}

function areApart(positions: readonly number[]): boolean {
  return positions.every(
    (position, index) =>
      index === 0 ||
      position - (positions[index - 1] ?? 0) > DAYS_BETWEEN_AMOUNTS,
  );
}

function labelledDays(
  days: readonly SpendingDay[],
  highest: SpendingDay | null,
  { cutFrom }: ChartScale,
): ReadonlySet<string> {
  const cut = days
    .filter(day => sizeOf(day) >= cutFrom)
    .sort((a, b) => sizeOf(b) - sizeOf(a));
  const chosen: number[] = [];
  for (const day of highest ? [highest, ...cut] : cut) {
    const position = days.indexOf(day);
    const hasRoom = chosen.every(
      other => Math.abs(other - position) > DAYS_BETWEEN_AMOUNTS,
    );
    if (hasRoom) chosen.push(position);
  }
  return new Set(chosen.flatMap(position => days[position]?.day ?? []));
}

/**
 * Every day of a month with what it cost. A few days far above the rest, such
 * as rent, are cut short so that ordinary days keep their size.
 */
export function spendingDays({
  month,
  today,
  daysPassed,
  purchases,
  bills,
}: {
  month: string;
  today: string;
  daysPassed: number;
  purchases: readonly Purchase[];
  bills: readonly UpcomingTransaction[];
}): SpendingDays {
  const purchasesByDay = groupBy(purchases, ({ day }) => day);
  const billsByDay = groupBy(bills, ({ date }) => date);
  const days = daysFrom(monthStart(month), monthEnd(month)).map(day =>
    dayOf(
      day,
      purchasesByDay.get(day) ?? [],
      day >= today ? (billsByDay.get(day) ?? []) : [],
    ),
  );

  const scale = scaleWithCuts(days.map(sizeOf), {
    most: 3,
    times: 2.5,
    canCut: areApart,
  });
  const ordinary = days.filter(({ spent }) => spent < scale.cutFrom);
  const cutCount = days.length - ordinary.length;
  const top = days.reduce<SpendingDay | null>(
    (best, day) => (day.spent > (best?.spent ?? 0) ? day : best),
    null,
  );

  return {
    days,
    scale,
    usual:
      daysPassed > 0
        ? sum(ordinary.map(({ spent }) => spent)) /
          Math.max(1, daysPassed - cutCount)
        : 0,
    highest: top,
    labelled: labelledDays(days, top, scale),
    moneyBack: 0 - sum(days.map(({ spent }) => Math.min(0, spent))),
    hasBills: days.some(({ spent, due }) => due > 0 && spent === 0),
  };
}
