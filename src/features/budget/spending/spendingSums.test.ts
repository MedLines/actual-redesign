import { describe, expect, it } from 'vitest';

import type { Purchase } from './purchases';
import { scaleWithCuts } from './scaleWithCuts';
import { spendingDays } from './spendingDays';
import { usualMonth } from './usualMonth';

const purchase = (day: string, amount: number): Purchase => ({
  day,
  amount,
  categoryId: 'groceries',
  payeeId: 'lidl',
});

describe('scaleWithCuts', () => {
  it('cuts a value far above the rest', () => {
    const { top, cutFrom } = scaleWithCuts([1240, 80, 60, 40], {
      most: 1,
      times: 3,
    });
    expect(cutFrom).toBe(1240);
    expect(top).toBeLessThan(1240);
  });

  it('leaves values alone that are close to each other', () => {
    expect(scaleWithCuts([90, 80, 60, 40], { most: 1, times: 3 })).toEqual({
      top: 90,
      cutFrom: Infinity,
    });
  });
});

describe('spendingDays', () => {
  it('leaves rent out of a usual day, and shows only bills still to come', () => {
    const result = spendingDays({
      month: '2026-12',
      today: '2026-12-05',
      daysPassed: 5,
      purchases: [
        purchase('2026-12-01', 124_000),
        purchase('2026-12-02', 4_000),
        purchase('2026-12-03', 2_000),
        purchase('2026-12-04', 6_000),
      ],
      bills: [],
    });
    expect(result.days).toHaveLength(31);
    expect(result.usual).toBe(3_000);
    expect(result.highest?.day).toBe('2026-12-01');
    expect(result.hasBills).toBe(false);
  });
});

describe('usualMonth', () => {
  it('starts at the first month with spending and leaves this one out of the average', () => {
    const { months, usual } = usualMonth('2026-12', [
      purchase('2026-10-03', 200),
      purchase('2026-11-03', 400),
      purchase('2026-12-03', 50),
    ]);
    expect(months.map(({ month }) => month)).toEqual([
      '2026-10',
      '2026-11',
      '2026-12',
    ]);
    expect(usual).toBe(300);
  });
});
