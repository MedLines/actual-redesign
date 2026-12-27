import { monthOf } from '@/lib/months';

type Movement = { date: string; amount: number };

/** What a group of transactions adds up to. Amounts are whole cents. */
export type MoneyTotals = {
  count: number;
  /** Below zero when more went out than came in. */
  total: number;
  lastDate: string | null;
  /** By month, how much moved in either direction. */
  movedByMonth: ReadonlyMap<string, number>;
};

export function addUp(movements: readonly Movement[]): MoneyTotals {
  const movedByMonth = new Map<string, number>();
  let total = 0;
  let lastDate: string | null = null;
  for (const { date, amount } of movements) {
    const month = monthOf(date);
    total += amount;
    movedByMonth.set(month, (movedByMonth.get(month) ?? 0) + Math.abs(amount));
    if (lastDate === null || date > lastDate) lastDate = date;
  }
  return { count: movements.length, total, lastDate, movedByMonth };
}

/** The largest amount, which fills a whole bar. */
export function fullBarAmount(totals: readonly number[]): number {
  return Math.max(1, ...totals.map(Math.abs));
}

export function shareOfBar(total: number, full: number): number {
  return Math.min(1, Math.abs(total) / full);
}
