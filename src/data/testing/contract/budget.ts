import { beforeEach, describe, expect, it } from 'vitest';

import { TO_BUDGET } from '../../source/budget';

import {
  add,
  balanceOf,
  envelopeMonth,
  expenseIn,
  type OpenEmptyBudget,
  setUpBudget,
  type TestBudget,
  trackingMonth,
} from './testBudget';

import { addMonths } from '@/lib/months';

/** 1,000 comes in last month, 600 of it is budgeted and 250 is spent. */
async function spendLastMonth(budget: TestBudget): Promise<void> {
  const { source, lastMonth, checking, salary, food, rent } = budget;
  await source.addTransactions(checking, [
    { date: `${lastMonth}-01`, amount: 100000, category: salary },
    { date: `${lastMonth}-10`, amount: -25000, category: food },
  ]);
  await source.setBudgetAmount(lastMonth, food, 20000);
  await source.setBudgetAmount(lastMonth, rent, 40000);
}

export function describeEnvelopeBudget(open: OpenEmptyBudget): void {
  describe('envelope budget', () => {
    let budget: TestBudget;
    beforeEach(async () => {
      budget = await setUpBudget(open);
      await spendLastMonth(budget);
    });

    it('carries balances over and takes overspending off what is left', async () => {
      const { source, lastMonth, month, food, rent } = budget;
      expect(await envelopeMonth(source, lastMonth)).toMatchObject({
        totalIncome: 100000,
        totalBudgeted: -60000,
        totalSpent: -25000,
        toBudget: 40000,
      });
      expect(await envelopeMonth(source, month)).toMatchObject({
        fromLastMonth: 40000,
        lastMonthOverspent: -5000,
        toBudget: 35000,
      });
      expect(await balanceOf(source, month, food)).toBe(0);
      expect(await balanceOf(source, month, rent)).toBe(40000);
    });

    it('rolls overspending over from the month it is switched on', async () => {
      const { source, lastMonth, month, food } = budget;
      await source.setBudgetCarryover(month, food, true);
      expect(await balanceOf(source, month, food)).toBe(0);
      await source.setBudgetCarryover(lastMonth, food, true);
      const read = await envelopeMonth(source, month);
      expect(expenseIn(read, food).balance).toBe(-5000);
      expect(read).toMatchObject({ lastMonthOverspent: 0, toBudget: 40000 });

      await source.setBudgetCarryover(month, food, false);
      const before = await source.getBudgetMonth(lastMonth);
      expect(expenseIn(before, food).carryover).toBe(true);
      const later = await source.getBudgetMonth(addMonths(month, 3));
      expect(expenseIn(later, food).carryover).toBe(false);
    });

    it('holds no more for next month than there is', async () => {
      const { source, month } = budget;
      const next = addMonths(month, 1);
      expect(await source.holdBudgetForNextMonth(month, 10000)).toBe(true);
      expect(await envelopeMonth(source, month)).toMatchObject({
        forNextMonth: 10000,
        toBudget: 25000,
      });
      expect(await source.holdBudgetForNextMonth(month, 99999)).toBe(true);
      expect(await source.holdBudgetForNextMonth(month, 1)).toBe(false);
      expect(await envelopeMonth(source, month)).toMatchObject({
        forNextMonth: 35000,
        toBudget: 0,
      });
      expect((await envelopeMonth(source, next)).toBudget).toBe(35000);
      await source.resetBudgetHold(month);
      expect((await envelopeMonth(source, month)).toBudget).toBe(35000);
    });

    it('holds less again when nothing is left', async () => {
      const { source, month } = budget;
      await source.holdBudgetForNextMonth(month, 35000);
      expect(await source.holdBudgetForNextMonth(month, -5000)).toBe(true);
      expect(await envelopeMonth(source, month)).toMatchObject({
        forNextMonth: 30000,
        toBudget: 5000,
      });
      expect(await source.holdBudgetForNextMonth(month, -99999)).toBe(true);
      expect(await envelopeMonth(source, month)).toMatchObject({
        forNextMonth: 0,
        toBudget: 35000,
      });
    });

    it('suggests what each way to fill a category writes', async () => {
      const { source, month, food, salary } = budget;
      expect(await source.getBudgetSuggestions(month, food)).toEqual({
        lastMonth: 20000,
        average3: 25000,
        average6: 25000,
        average12: 25000,
      });
      await source.applyBudgetAction(month, 'set-3-month-average', [food]);
      const filled = await envelopeMonth(source, month);
      expect(expenseIn(filled, food).budgeted).toBe(25000);
      const { lastMonth } = await source.getBudgetSuggestions(month, salary);
      expect(lastMonth).toBeNull();
    });

    it('covers overspending as far as the money goes, and notes it', async () => {
      const { source, lastMonth, food, rent } = budget;
      await source.coverOverspending(lastMonth, food, rent, 3000);
      expect(await balanceOf(source, lastMonth, food)).toBe(-2000);
      expect(await balanceOf(source, lastMonth, rent)).toBe(37000);
      await source.coverOverspending(lastMonth, food, TO_BUDGET);
      const month = await envelopeMonth(source, lastMonth);
      expect(expenseIn(month, food).balance).toBe(0);
      expect(month.toBudget).toBe(38000);
      const note = await source.getNote(`budget-${lastMonth}`);
      expect(note?.note.split('\n')).toEqual([
        expect.stringContaining('30.00 from Test rent → Test food'),
        expect.stringContaining('20.00 from To Budget → Test food'),
      ]);
    });

    it('moves money between categories and what is left to budget', async () => {
      const { source, month, food, rent } = budget;
      await source.transferBudget(month, 15000, rent, food);
      await source.transferBudget(month, 5000, rent, TO_BUDGET);
      await source.transferAvailable(month, 999999, food);
      const read = await envelopeMonth(source, month);
      expect(expenseIn(read, rent).balance).toBe(20000);
      expect(expenseIn(read, food).balance).toBe(55000);
      expect(read.toBudget).toBe(0);
    });

    it('takes money back when more was budgeted than there is', async () => {
      const { source, month, food, rent } = budget;
      await source.setBudgetAmount(month, food, 50000);
      expect((await envelopeMonth(source, month)).toBudget).toBe(-15000);
      await source.coverOverbudgeted(month, rent);
      const read = await envelopeMonth(source, month);
      expect(read.toBudget).toBe(0);
      expect(expenseIn(read, rent).balance).toBe(25000);
    });

    it('leaves money off budget out', async () => {
      const { source, month, today, mortgage } = budget;
      await add(source, mortgage, { date: today, amount: 700000 });
      expect((await envelopeMonth(source, month)).toBudget).toBe(35000);
    });

    it('fills in amounts from before', async () => {
      const { source, lastMonth, month, food, rent, checking } = budget;
      await add(source, checking, {
        date: `${addMonths(lastMonth, -1)}-10`,
        amount: -10000,
        category: food,
      });
      const amount = async (category: string, at = month) =>
        expenseIn(await source.getBudgetMonth(at), category).budgeted;

      await source.applyBudgetAction(month, 'copy-last-month');
      expect([await amount(food), await amount(rent)]).toEqual([20000, 40000]);
      // Two months of history, so the average is over two.
      await source.applyBudgetAction(month, 'set-6-month-average');
      expect([await amount(food), await amount(rent)]).toEqual([17500, 0]);
      await source.applyBudgetAction(month, 'set-zero', [food]);
      expect(await amount(food)).toBe(0);

      const spring = `${Number(month.slice(0, 4)) + 1}-03`;
      await source.setBudgetAmount(spring, food, 700);
      await source.applyBudgetAction(spring, 'copy-until-year-end', [food]);
      expect(await amount(food, addMonths(spring, 9))).toBe(700);
      expect(await amount(food, addMonths(spring, 10))).toBe(0);
    });

    it('can be budgeted for the next twelve months', async () => {
      const { source, month } = budget;
      expect(await source.getBudgetMonths()).toContain(addMonths(month, 11));
    });
  });
}

export function describeTrackingBudget(open: OpenEmptyBudget): void {
  describe('tracking budget', () => {
    let budget: TestBudget;
    beforeEach(async () => {
      budget = await setUpBudget(open);
      await budget.source.setPreference('budgetType', 'tracking');
      await spendLastMonth(budget);
      await budget.source.setBudgetAmount(
        budget.lastMonth,
        budget.salary,
        90000,
      );
    });

    it('compares what was planned with what happened', async () => {
      const { source, lastMonth } = budget;
      expect(await trackingMonth(source, lastMonth)).toMatchObject({
        budgetedIncome: 90000,
        totalBudgeted: 60000,
        projectedSavings: 30000,
        totalIncome: 100000,
        totalSpent: -25000,
        savings: 75000,
      });
    });

    it('starts each month at zero unless a balance rolls over', async () => {
      const { source, lastMonth, month, food, rent } = budget;
      expect(await balanceOf(source, month, rent)).toBe(0);
      expect(await balanceOf(source, month, food)).toBe(0);
      await source.setBudgetCarryover(lastMonth, rent, true);
      await source.setBudgetCarryover(lastMonth, food, true);
      expect(await balanceOf(source, month, rent)).toBe(40000);
      expect(await balanceOf(source, month, food)).toBe(-5000);
    });

    it('leaves hidden categories out of the totals', async () => {
      const { source, lastMonth, rent } = budget;
      await source.updateCategory(rent, { hidden: true });
      expect((await trackingMonth(source, lastMonth)).totalBudgeted).toBe(
        20000,
      );
    });

    it('keeps its amounts apart from those of the envelope budget', async () => {
      const { source, lastMonth, food } = budget;
      await source.setPreference('budgetType', 'envelope');
      const month = await envelopeMonth(source, lastMonth);
      expect(expenseIn(month, food).budgeted).toBe(0);
    });
  });
}
