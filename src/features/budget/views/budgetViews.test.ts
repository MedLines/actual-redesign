import { describe, expect, it } from 'vitest';

import { findCategory } from '../shared/budgetMonth';

import { idsInView, onlyCategories } from './budgetViews';

import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';

const december = () =>
  createSampleBudgetSource({
    budget: 'home',
    storage: createMemoryStorage(),
  }).getBudgetMonth('2026-12');

describe('The views of a budget', () => {
  it('finds what went over, and what has less than a third left', async () => {
    const budget = await december();
    expect(idsInView(budget, 'overspent')).toEqual(['eating-out']);
    const low = idsInView(budget, 'low');
    expect(low).toContain('groceries');
    // The rent is paid, and a goal that is saved up for is still to grow.
    expect(low).not.toContain('rent');
    for (const id of low) {
      expect(findCategory(budget, id)).toMatchObject({ goal: null });
    }
  });

  it('adds up only what shows, and leaves To Budget alone', async () => {
    const budget = await december();
    const part = onlyCategories(budget, new Set(['groceries', 'eating-out']));
    const sum = (key: 'budgeted' | 'spent' | 'balance') =>
      ['groceries', 'eating-out']
        .map(id => findCategory(budget, id))
        .reduce(
          (total, category) =>
            total + (category && !category.is_income ? category[key] : 0),
          0,
        );
    expect(part.categoryGroups).toHaveLength(1);
    expect(part.categoryGroups[0]).toMatchObject({
      budgeted: sum('budgeted'),
      spent: sum('spent'),
      balance: sum('balance'),
    });
    expect(part.totalBudgeted).toBe(0 - sum('budgeted'));
    expect(part.totalBalance).toBe(sum('balance'));
    expect(part).toHaveProperty(
      'toBudget',
      budget.type === 'envelope' ? budget.toBudget : 0,
    );
  });
});
