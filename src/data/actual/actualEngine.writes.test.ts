// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { BudgetSource } from '../BudgetSource';
import { setUpBudget, type TestBudget } from '../testing/contract/testBudget';
import type { NewCustomReport } from '../types';

import type { Engine } from './engine';
import { makeEmptyFile, openCheckedBudget } from './openCheckedBudget';
import { startNodeEngine } from './startNodeEngine';

import { addDays } from '@/lib/dates';

/** Each change here is compared with Actual, taken back and made again. */
describe('Changes to a budget from Actual', () => {
  let engine: Engine;
  let file: Uint8Array;
  let budget: TestBudget;
  let source: BudgetSource;

  beforeAll(async () => {
    engine = await startNodeEngine();
    const empty = await makeEmptyFile(engine);
    await setUpBudget(() => openCheckedBudget({ engine, file: empty }));
    file = await engine.exportBudget();
  });
  beforeEach(async () => {
    source = await openCheckedBudget({ engine, file, undoes: true });
    const accounts = await source.getAccounts();
    const categories = await source.getCategories();
    const idOf = (rows: { id: string; name: string }[], name: string) =>
      rows.find(row => row.name === name)?.id ?? '';
    const today = source.today();
    budget = {
      ...{ source, today },
      month: today.slice(0, 7),
      lastMonth: addDays(`${today.slice(0, 7)}-01`, -1).slice(0, 7),
      checking: idOf(accounts, 'Checking'),
      savings: idOf(accounts, 'Savings'),
      mortgage: idOf(accounts, 'Mortgage'),
      food: idOf(categories, 'Test food'),
      rent: idOf(categories, 'Test rent'),
      salary: idOf(categories, 'Test salary'),
    };
  });

  it('moves and groups accounts', async () => {
    const { checking, savings, mortgage } = budget;
    await source.updateAccount(checking, { name: 'Daily' });
    const bank = await source.createAccountGroup({ name: 'Bank' });
    const other = await source.createAccountGroup({ name: 'Other' });
    await source.updateAccountGroup(other, { name: 'Elsewhere' });
    await source.moveAccountGroup(other, bank);
    await source.moveAccount(savings, checking, bank);
    await source.moveAccount(checking, null);
    await source.updateAccount(mortgage, { account_group_id: other });
    await source.createAccount({ name: 'Cash', account_group_id: bank }, -1234);
    await source.deleteAccountGroup(bank);
    await source.deleteAccount(mortgage);
  });

  it('moves, hides and deletes categories', async () => {
    const { food, rent, checking, month, today } = budget;
    const first = await source.createCategoryGroup({ name: 'First' });
    const last = await source.createCategoryGroup({ name: 'Last' });
    await source.moveCategoryGroup(last, first);
    await source.updateCategoryGroup(first, { name: 'One', hidden: true });
    await source.updateCategory(food, { name: 'Eating' });
    await source.updateCategory(food, { hidden: true });
    await source.moveCategory(rent, last, null);
    await source.moveCategory(food, last, rent);
    await source.addTransactions(checking, [
      { date: today, amount: -500, category: food },
    ]);
    await source.setBudgetAmount(month, food, 900);
    await source.deleteCategoryGroup(first);
    await source.deleteCategoryGroup(last, budget.salary).catch(() => null);
    const left = await source.createCategoryGroup({ name: 'Left' });
    const kept = await source.createCategory({ name: 'Kept', group_id: left });
    await source.deleteCategoryGroup(last, kept);
  });

  it('fills a year, one category and a group', async () => {
    const { month, lastMonth, food, rent } = budget;
    await source.setBudgetAmount(lastMonth, food, 700);
    await source.setBudgetAmount(lastMonth, rent, 900);
    await source.applyBudgetAction(month, 'copy-last-month');
    await source.applyBudgetAction(month, 'copy-until-year-end', [food, rent]);
    await source.applyBudgetAction(lastMonth, 'copy-until-year-end');
    await source.applyBudgetAction(month, 'set-zero', [food]);
    await source.applyBudgetAction(month, 'set-zero');
    await source.applyBudgetAction(month, 'set-12-month-average', [rent]);
  });

  it('goes back past a preference to what was changed before it', async () => {
    const { food, month } = budget;
    const now = async () => {
      const [first] = await source.getBudgetMonths();
      return {
        first,
        month: await source.getBudgetMonth(month),
        note: await source.getNote(food),
        hidesCents: (await source.getPreferences()).hideFraction,
        learns: (await source.getPreferences())['learn-categories'],
      };
    };
    // The same as none, and what Actual keeps when it goes back.
    await source.setPreference('learn-categories', 'true');
    const states = [await now()];
    const changes = [
      () => source.setBudgetAmount(month, food, 777),
      () => source.setPreference('hideFraction', 'true'),
      () => source.updateNote(food, 'Between'),
      () => source.setPreference('hideFraction', 'false'),
      () => source.setPreference('learn-categories', 'false'),
      () => source.setBudgetAmount(month, food, 888),
    ];
    for (const change of changes) {
      await change();
      states.push(await now());
    }
    const last = states.length - 1;
    for (let at = last - 1; at >= 0; at--) {
      await source.undo();
      // The export waits until Actual has gone back as well.
      await source.exportBudget();
      expect(await now()).toEqual(states[at]);
    }
    for (let at = 1; at <= last; at++) {
      await source.redo();
      await source.exportBudget();
      expect(await now()).toEqual(states[at]);
    }
  });

  it('keeps notes, tags and preferences', async () => {
    const { food, checking, today } = budget;
    await source.updateNote(food, 'Less *out*');
    await source.updateNote(food, '');
    await source.addTransactions(checking, [
      { date: today, amount: -500, notes: 'Trip #Rome #food' },
    ]);
    const found = await source.discoverTags();
    expect(found).toHaveLength(2);
    const [tag] = found;
    await source.updateTag(tag?.id ?? '', { color: '#ff0000' });
    await source.updateTag(tag?.id ?? '', { tag: 'Italy' });
    await source.createTag({ tag: 'new', color: null, description: 'Later' });
    await source.deleteTag(tag?.id ?? '');
    await source.setPreference('hideFraction', 'true');
    await source.setPreference('hideFraction', undefined);
  });

  it('keeps payees and what is learned about them', async () => {
    const { checking, food, today } = budget;
    const shop = await source.createPayee({ name: 'Shop' });
    await source.updatePayee(shop, { favorite: true });
    await source.updatePayee(shop, { name: 'The shop' });
    for (const amount of [-1, -2, -3, -4]) {
      await source.addTransactions(
        checking,
        [{ date: today, amount, payee: shop, category: food }],
        { learnCategories: true },
      );
    }
    await source.learnPayeeNames(['SHOP 12', 'Shop 13'], shop);
    await source.deletePayee(shop);
  });

  it('splits, joins, copies and repairs transactions', async () => {
    const { checking, food, rent, today } = budget;
    const ids = await source.addTransactions(checking, [
      { date: today, amount: -500, category: food },
      { date: today, amount: -700, category: rent },
    ]);
    const whole = await source.makeSplitTransaction(ids);
    await source.updateTransaction(whole, { amount: -1500 });
    await source.duplicateTransactions([whole]);
    await source.unsplitTransactions([whole]);
    await source.repairTransactions();
    const [first = '', second = ''] = ids;
    await source.batchUpdateTransactions({
      updated: [{ id: first, notes: 'Changed with others' }],
      deleted: [second],
    });
    const seen = {
      stage: null,
      conditionsOp: 'and' as const,
      conditions: [{ field: 'amount', op: 'gt', value: -100000 } as const],
      actions: [{ op: 'set', field: 'notes', value: 'Seen' } as const],
    };
    const rule = await source.createRule(seen);
    await source.updateRule({ ...seen, id: rule, stage: 'pre' });
    const all = (await source.getTransactions()).map(({ id }) => id);
    await source.applyRules(all);
    await source.deleteRule(rule);
  });

  it('keeps a rule for payments without some tags', async () => {
    const conditions = [
      { field: 'notes', op: 'hasNoneOfTags', value: '#trip' } as const,
    ];
    const id = await source.createRule({
      stage: null,
      conditionsOp: 'and',
      conditions,
      actions: [{ op: 'set', field: 'category', value: budget.food }],
    });
    expect(await source.getRules()).toContainEqual(
      expect.objectContaining({ id, conditions }),
    );
  });

  it('changes and deletes schedules', async () => {
    const { checking, food, today } = budget;
    const base = { account: checking, amount: -900, amountOp: 'is' as const };
    const start = addDays(today, 4);
    const gym = await source.createSchedule({
      ...base,
      name: 'Gym',
      date: { frequency: 'weekly', start },
    });
    const gift = await source.createSchedule({ ...base, date: start });
    await source.updateSchedule(gym, { name: null, amount: -950 });
    await source.updateSchedule(gym, { custom_upcoming_length: '14' });
    await source.updateSchedule(gym, {
      date: { frequency: 'monthly', start: addDays(today, 6) },
      category: food,
    });
    await source.moveSchedule(gift, gym);
    await source.updateSchedule(gift, { completed: true });
    await source.updateSchedule(gift, { completed: false });
    await source.deleteSchedule(gym);
    await source.postScheduledTransaction(gift);
  });

  it('keeps saved filters', async () => {
    const id = await source.createFilter({
      name: 'Food',
      conditionsOp: 'and',
      conditions: [{ field: 'category', op: 'is', value: budget.food }],
    });
    await source.updateFilter(id, {
      name: 'Off budget',
      conditions: [{ field: 'account', op: 'offBudget', value: null }],
    });
    await source.deleteFilter(id);
  });

  it('keeps reports and dashboards', async () => {
    const report: NewCustomReport = {
      ...{ name: 'Food', startDate: '2026-01', endDate: '2026-12' },
      ...{ isDateStatic: false, dateRange: 'Last 6 months', mode: 'total' },
      ...{ groupBy: 'Category', tagScope: { mode: 'all' } },
      ...{ interval: 'Monthly', balanceType: 'Payment', sortBy: 'desc' },
      ...{ showEmpty: false, showOffBudget: false, trimIntervals: false },
      ...{ showHiddenCategories: false, includeCurrentInterval: true },
      ...{ showUncategorized: false, showTrendLines: false },
      ...{ graphType: 'BarGraph', conditionsOp: 'and' },
      conditions: [{ field: 'account', op: 'onBudget', value: null }],
    } as NewCustomReport;
    const id = await source.createCustomReport(report);
    await source.updateCustomReport(id, { name: 'Eating', showEmpty: true });
    const pageId = await source.createDashboardPage('Mine');
    const other = await source.createDashboardPage('Other');
    await source.renameDashboardPage(other, 'Another');
    await source.moveDashboardPage(other, pageId);
    const place = { dashboard_page_id: pageId, x: 0, y: 0, width: 4 };
    const card = await source.addDashboardWidget({
      ...{ ...place, height: 2, type: 'custom-report', meta: { id } },
    });
    const sum = await source.addDashboardWidget({
      ...{ ...place, y: 2, height: 2, type: 'summary-card' },
      meta: { content: { type: 'sum' } },
    });
    await source.updateDashboard([
      { id: card, x: 4 },
      { id: sum, y: 0 },
    ]);
    await source.updateDashboardWidget({
      id: sum,
      meta: { name: 'Total', content: { type: 'avgPerMonth' } },
    });
    await source.copyDashboardWidget(sum, other);
    await source.removeDashboardWidget(sum);
    await source.resetDashboardPage(other);
    await source.deleteCustomReport(id);
    await source.deleteDashboardPage(other);
  });
});
