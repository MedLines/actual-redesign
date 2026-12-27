import { describe, expect, it } from 'vitest';

import { isOverspent, shareLeft } from './budgetMonth';

const overspent = { spent: -80_00, balance: -30_00, goal: null };

describe('shareLeft', () => {
  it('is below 0 when a category went over its budget', () => {
    expect(shareLeft(overspent, true)).toBe(-1);
    expect(isOverspent(overspent, true)).toBe(true);
  });

  it('is empty, and not overspent, before anything is planned', () => {
    expect(shareLeft(overspent, false)).toBe(0);
    expect(isOverspent(overspent, false)).toBe(false);
  });

  it('is what is left of the money there was', () => {
    const half = { spent: -50_00, balance: 50_00, goal: null };
    expect(shareLeft(half, true)).toBe(0.5);
  });
});
