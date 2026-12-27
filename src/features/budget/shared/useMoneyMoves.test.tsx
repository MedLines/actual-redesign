import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useMoneyMoves } from './useMoneyMoves';

import {
  BudgetSourceProvider,
  type ExpenseCategoryMonth,
  TO_BUDGET,
} from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';

const MONTH = '2026-12';

describe('useMoneyMoves', () => {
  it('covers each category with what it misses, known before the first write', async () => {
    const source = createSampleBudgetSource({ storage: createMemoryStorage() });
    await source.setBudgetAmount(MONTH, 'coffee', 0);
    const { categoryGroups } = await source.getBudgetMonth(MONTH);
    const overspent = categoryGroups
      .flatMap(group => (group.is_income ? [] : group.categories))
      .filter(({ balance }: ExpenseCategoryMonth) => balance < 0);
    const cover = vi.spyOn(source, 'coverOverspending');

    const { result } = renderHook(() => useMoneyMoves(MONTH), {
      wrapper: ({ children }) => (
        <BudgetSourceProvider source={source}>{children}</BudgetSourceProvider>
      ),
    });
    await result.current.coverAll(overspent);

    expect(overspent.length).toBeGreaterThan(1);
    expect(cover.mock.calls).toEqual(
      overspent.map(({ id, balance }) => [MONTH, id, TO_BUDGET, 0 - balance]),
    );
    await source.undo();
    expect(await source.getBudgetMonth(MONTH)).toMatchObject({
      categoryGroups,
    });
  });
});
