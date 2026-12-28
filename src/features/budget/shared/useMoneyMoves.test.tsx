import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useMoneyMoves } from './useMoneyMoves';

import {
  type BudgetSource,
  BudgetSourceProvider,
  type ExpenseCategoryMonth,
  TO_BUDGET,
} from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';

const MONTH = '2026-12';

async function overspentOf(source: BudgetSource) {
  const { categoryGroups } = await source.getBudgetMonth(MONTH);
  return categoryGroups
    .flatMap(group => (group.is_income ? [] : group.categories))
    .filter(({ balance }: ExpenseCategoryMonth) => balance < 0);
}

/** The sample budget with its overspent categories, and the hook on top of it. */
async function setUp(prepare?: (source: BudgetSource) => Promise<unknown>) {
  const source = createSampleBudgetSource({ storage: createMemoryStorage() });
  await prepare?.(source);
  const { categoryGroups } = await source.getBudgetMonth(MONTH);
  const overspent = await overspentOf(source);
  const cover = vi.spyOn(source, 'coverOverspending');
  const { result } = renderHook(() => useMoneyMoves(MONTH), {
    wrapper: ({ children }) => (
      <BudgetSourceProvider source={source}>{children}</BudgetSourceProvider>
    ),
  });
  return { source, categoryGroups, overspent, cover, result };
}

describe('useMoneyMoves', () => {
  it('covers each category with what it misses, known before the first write', async () => {
    const { source, categoryGroups, overspent, cover, result } = await setUp(
      each => each.setBudgetAmount(MONTH, 'coffee', 0),
    );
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

  it('covers once when Cover is pressed twice', async () => {
    const { overspent, cover, result } = await setUp();

    await Promise.all([
      result.current.coverAll(overspent),
      result.current.coverAll(overspent),
    ]);

    expect(cover).toHaveBeenCalledTimes(overspent.length);
  });

  it('covers again after a write that was refused', async () => {
    const { overspent, cover, result } = await setUp();
    cover.mockRejectedValueOnce(new Error('refused'));

    await result.current.coverAll(overspent);
    await result.current.coverAll(overspent);

    expect(cover.mock.calls.length).toBeGreaterThan(1);
  });

  it('covers again after an undo', async () => {
    const { source, overspent, cover, result } = await setUp();

    await result.current.coverAll(overspent);
    await source.undo();
    const again = await overspentOf(source);
    await result.current.coverAll(again);

    expect(again).toHaveLength(overspent.length);
    expect(cover).toHaveBeenCalledTimes(2 * overspent.length);
  });
});
