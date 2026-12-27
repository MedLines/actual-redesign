import type { ReactNode } from 'react';

import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  type BudgetSource,
  BudgetSourceProvider,
  type CategoryGroup,
  defaultCustomReport,
  useAccountBalances,
  useBalanceForecast,
  useBatch,
  useBudgetActions,
  useBudgetMonth,
  useCategoryActions,
  useCategoryGroups,
  useCustomReport,
  useImportExportActions,
  useImportSettings,
  useMoney,
  useNetWorth,
  usePending,
  usePreferenceActions,
  useSpending,
  useTransactionActions,
  useTransactions,
  useUndo,
} from '..';
import { createMemoryStorage, createSampleBudgetSource } from '../sample';

const month = '2026-12';

describe('hooks', () => {
  let source: BudgetSource;

  const render = <Result,>(hook: () => Result) =>
    renderHook(hook, {
      wrapper: ({ children }: { children: ReactNode }) => (
        <BudgetSourceProvider source={source}>{children}</BudgetSourceProvider>
      ),
    }).result;

  beforeEach(() => {
    source = createSampleBudgetSource({
      budget: 'home',
      storage: createMemoryStorage(),
    });
  });

  it('shows a change everywhere, and takes it back', async () => {
    const view = render(() => ({
      budget: useBudgetMonth(month),
      balances: useAccountBalances(),
      spending: useSpending({ isLive: true }),
      actions: useTransactionActions(),
      undo: useUndo(),
    }));
    await waitFor(() => {
      expect(view.current.spending.data?.upToNow.spent).toBe(-247_670);
      expect(view.current.budget.data?.totalSpent).toBe(-240_821);
      expect(view.current.balances.data?.get('checking')?.balance).toBe(
        221_436,
      );
    });

    await act(() =>
      view.current.actions.addTransactions('checking', [
        { date: '2026-12-26', amount: -1000, category: 'groceries' },
      ]),
    );
    await waitFor(() => {
      expect(view.current.spending.data?.upToNow.spent).toBe(-248_670);
      expect(view.current.budget.data?.totalSpent).toBe(-241_821);
      expect(view.current.balances.data?.get('checking')?.balance).toBe(
        220_436,
      );
      expect(view.current.undo.canUndo).toBe(true);
    });

    await act(() => view.current.undo.undo());
    await waitFor(() => {
      expect(view.current.budget.data?.totalSpent).toBe(-240_821);
      expect(view.current.undo.canRedo).toBe(true);
    });
  });

  it('leaves alone what a change has nothing to do with', async () => {
    const seen = new Set<CategoryGroup[] | undefined>();
    const view = render(() => {
      const groups = useCategoryGroups();
      seen.add(groups.data);
      return {
        groups,
        budget: useBudgetMonth(month),
        actions: useBudgetActions(),
      };
    });
    await waitFor(() => expect(view.current.budget.data).toBeDefined());
    await waitFor(() => expect(view.current.groups.data).toBeDefined());
    const { data: before } = view.current.budget;

    await act(() =>
      view.current.actions.setBudgetAmount(month, 'groceries', 60_000),
    );
    await waitFor(() => expect(view.current.budget.data).not.toBe(before));
    expect(seen.size).toBe(2);
  });

  it('says why a write was refused', async () => {
    const view = render(() => {
      const { createCategory } = useCategoryActions();
      return usePending(createCategory);
    });
    await act(() =>
      expect(
        view.current.run({ name: 'Groceries', group_id: 'group-food' }),
      ).rejects.toMatchObject({ code: 'duplicate-name' }),
    );
    await waitFor(() =>
      expect(view.current.error).toMatchObject({ code: 'duplicate-name' }),
    );
    act(() => view.current.reset());
    await waitFor(() => expect(view.current.error).toBeNull());
  });

  it('undoes a batch in one step', async () => {
    const view = render(() => ({
      budget: useBudgetMonth(month),
      actions: useBudgetActions(),
      batch: useBatch(),
      undo: useUndo(),
    }));
    await waitFor(() => expect(view.current.budget.data).toBeDefined());
    const before = view.current.budget.data?.totalBudgeted;
    await act(() =>
      view.current.batch.batchBudgetUpdates(async () => {
        await view.current.actions.setBudgetAmount(month, 'groceries', 1);
        await view.current.actions.setBudgetAmount(month, 'rent', 1);
      }),
    );
    await waitFor(() =>
      expect(view.current.budget.data?.totalBudgeted).not.toBe(before),
    );
    await act(() => view.current.undo.undo());
    await waitFor(() =>
      expect(view.current.budget.data?.totalBudgeted).toBe(before),
    );
  });

  it('writes amounts the way the budget does', async () => {
    const view = render(() => ({
      money: useMoney(),
      actions: usePreferenceActions(),
    }));
    await waitFor(() =>
      expect(view.current.money.format(123_456)).toBe('$1,234.56'),
    );
    await act(() =>
      view.current.actions.setPreference('numberFormat', 'dot-comma'),
    );
    await waitFor(() =>
      expect(view.current.money.format(123_456)).toBe('$1.234,56'),
    );
  });

  it('remembers how files are imported into an account', async () => {
    const view = render(() => ({
      settings: useImportSettings('checking'),
      actions: useImportExportActions(),
    }));
    await waitFor(() => expect(view.current.settings.data).toBeDefined());
    const { data: settings } = view.current.settings;
    if (!settings) throw new Error('No import settings');
    expect(settings.flipAmount).toBe(false);
    await act(() =>
      view.current.actions.saveImportSettings('checking', {
        ...settings,
        flipAmount: true,
      }),
    );
    await waitFor(() =>
      expect(view.current.settings.data?.flipAmount).toBe(true),
    );
  });

  it('exports what a query finds', async () => {
    const view = render(() => useImportExportActions());
    const csv = await view.current.exportTransactions({
      accountId: 'car-loan',
      start: '2026-04-01',
    });
    expect(csv.trim().split('\n').length).toBeGreaterThan(1);
    expect(csv).toContain('Car loan');
  });

  it('forecasts from the plan in a tracking budget only', async () => {
    const meta = { source: 'tracking-budget', monthsFromToday: 2 } as const;
    const view = render(() => useBalanceForecast(meta));
    await waitFor(() => {
      expect(view.current.data?.points.length).toBeGreaterThan(2);
    });
    const accounts = await source.getAccounts();
    const onBudget = accounts.filter(({ offbudget }) => !offbudget);
    const balances = await Promise.all(
      onBudget.map(({ id }) => source.getAccountBalance(id)),
    );
    const now = balances.reduce((all, balance) => all + balance, 0);

    await act(async () => {
      await source.setPreference('budgetType', 'tracking');
      await source.setBudgetAmount(month, 'salary', 1_000_000);
    });
    const { totalBudgeted } = await source.getBudgetMonth(month);
    await waitFor(() => {
      expect(view.current.data?.points[0]).toEqual({
        date: '2026-12-31',
        balance: now + 1_000_000 - totalBudgeted,
        payments: [],
      });
      expect(view.current.data?.points[1]?.date).toBe('2027-01-31');
      expect(view.current.data?.points).toHaveLength(2);
    });
  });

  it('adds up reports from the same transactions', async () => {
    const view = render(() => ({
      netWorth: useNetWorth(),
      spent: useCustomReport({
        ...defaultCustomReport,
        dateRange: 'This month',
        showUncategorized: false,
      }),
      budgeted: useCustomReport({
        ...defaultCustomReport,
        dateRange: 'This month',
        balanceType: 'Budgeted',
        groupBy: 'Group',
      }),
      uncategorized: useTransactions({ scope: 'uncategorized' }),
    }));
    await waitFor(() => {
      expect(view.current.netWorth.data?.netWorth).toBe(2_021_379);
      expect(view.current.spent.data?.total.value).toBe(240_821);
      expect(view.current.budgeted.data?.total.value).toBe(330_500);
      expect(view.current.uncategorized.data?.transactions).toHaveLength(5);
    });
  });
});
