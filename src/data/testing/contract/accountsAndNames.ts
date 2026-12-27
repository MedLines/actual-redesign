import { beforeEach, describe, expect, it } from 'vitest';

import {
  add,
  balanceOf,
  find,
  type OpenEmptyBudget,
  setUpBudget,
  type TestBudget,
  transferPayee,
} from './testBudget';

export function describeAccounts(open: OpenEmptyBudget): void {
  describe('accounts', () => {
    let budget: TestBudget;
    beforeEach(async () => {
      budget = await setUpBudget(open);
    });

    it('start with a transaction from Starting Balance', async () => {
      const { source } = budget;
      const id = await source.createAccount({ name: 'Cash' }, 4200);
      const [first] = await source.getTransactions(id);
      expect(first).toMatchObject({
        amount: 4200,
        starting_balance_flag: true,
      });
      expect(first?.category).not.toBeNull();
    });

    it('lock what is cleared when they are reconciled, and add the difference', async () => {
      const { source, today, checking } = budget;
      const cleared = await add(source, checking, {
        date: today,
        amount: -1000,
        cleared: true,
      });
      const open_ = await add(source, checking, {
        date: today,
        amount: -300,
        cleared: false,
      });
      await source.reconcileAccount(checking, -1250);
      expect((await find(source, cleared)).reconciled).toBe(true);
      expect((await find(source, open_)).reconciled).toBe(false);
      expect(await source.getAccountBalance(checking)).toBe(-1550);
    });

    it('close only when their balance has somewhere to go', async () => {
      const { source, today, checking, savings } = budget;
      await add(source, checking, { date: today, amount: 5000 });
      await expect(source.closeAccount(checking)).rejects.toMatchObject({
        code: 'balance-not-zero',
      });
      await source.closeAccount(checking, savings);
      expect(await source.getAccountBalance(checking)).toBe(0);
      expect(await source.getAccountBalance(savings)).toBe(5000);
      await source.closeAccount(budget.mortgage);
      const ids = (await source.getAccounts()).map(({ id }) => id);
      expect(ids).not.toContain(budget.mortgage);
    });

    it('close with nothing left in them, whatever the rules say', async () => {
      const { source, today, checking, savings } = budget;
      await add(source, checking, { date: today, amount: 5000 });
      await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [
          {
            field: 'payee',
            op: 'is',
            value: await transferPayee(source, savings),
          },
        ],
        actions: [{ op: 'set', field: 'amount', value: -200 }],
      });
      await source.closeAccount(checking, savings);
      expect(await source.getAccountBalance(checking)).toBe(0);
      expect(await source.getAccountBalance(savings)).toBe(5000);
    });

    it('leave the other half of a transfer behind when they are deleted', async () => {
      const { source, today, checking, savings } = budget;
      await add(source, checking, {
        date: today,
        amount: -900,
        payee: await transferPayee(source, savings),
      });
      await source.deleteAccount(savings);
      const [left] = await source.getTransactions(checking);
      expect(left).toMatchObject({
        amount: -900,
        payee: null,
        transfer_id: null,
      });
    });

    it('stay when their group is deleted', async () => {
      const { source, checking, savings } = budget;
      const group = await source.createAccountGroup({ name: 'Every day' });
      await source.updateAccountGroup(group, { name: 'Daily' });
      await source.moveAccount(savings, checking, group);
      const [first] = await source.getAccounts();
      expect(first).toMatchObject({ id: savings, account_group_id: group });
      await source.deleteAccountGroup(group);
      const [still] = await source.getAccounts();
      expect(still).toMatchObject({ id: savings, account_group_id: null });
    });
  });
}

export function describeNames(open: OpenEmptyBudget): void {
  describe('categories, payees and tags', () => {
    let budget: TestBudget;
    beforeEach(async () => {
      budget = await setUpBudget(open);
    });

    it('refuse a name that is taken, whatever its case', async () => {
      const { source, rent } = budget;
      const groups = await source.getCategoryGroups();
      const group = groups.find(({ name }) => name === 'Test expenses');
      const taken = { code: 'duplicate-name' };
      await expect(
        source.createCategory({ name: 'test FOOD', group_id: group?.id ?? '' }),
      ).rejects.toMatchObject(taken);
      await expect(
        source.updateCategory(rent, { name: 'Test food' }),
      ).rejects.toMatchObject(taken);
      await expect(
        source.createCategoryGroup({ name: 'test expenses' }),
      ).rejects.toMatchObject(taken);
    });

    it('move money and history when a category is deleted', async () => {
      const { source, today, month, checking, food, rent } = budget;
      await source.setBudgetAmount(month, food, 5000);
      const id = await add(source, checking, {
        date: today,
        amount: -2000,
        category: food,
      });
      expect(await source.mustTransferCategories([food])).toBe(true);
      await expect(source.deleteCategory(food)).rejects.toMatchObject({
        code: 'transfer-category-required',
      });
      await source.deleteCategory(food, rent);
      expect((await find(source, id)).category).toBe(rent);
      expect(await balanceOf(source, month, rent)).toBe(3000);
    });

    it('move transactions and rules when payees are merged', async () => {
      const { source, today, checking } = budget;
      const [kept, merged] = [
        await source.createPayee({ name: 'Lidl' }),
        await source.createPayee({ name: 'LIDL 4471' }),
      ];
      const id = await add(source, checking, {
        date: today,
        amount: -100,
        payee: merged,
      });
      await source.learnPayeeNames(['LIDL 4471'], merged);
      await source.mergePayees(kept, [merged]);
      expect((await find(source, id)).payee).toBe(kept);
      expect(await source.getPayeeRules(kept)).toHaveLength(1);
      await expect(
        source.deletePayee(await transferPayee(source, checking)),
      ).rejects.toMatchObject({ code: 'invalid-value' });
    });

    it('rename a tag wherever it is used', async () => {
      const { source, today, checking } = budget;
      const id = await add(source, checking, {
        date: today,
        amount: -100,
        notes: 'Train #work #workshop',
      });
      const found = await source.discoverTags();
      const work = found.find(({ tag }) => tag === 'work');
      await source.updateTag(work?.id ?? '', { tag: 'office' });
      expect((await find(source, id)).notes).toBe('Train #office #workshop');
    });

    it('merge tags, and leave one in each note', async () => {
      const { source, today, checking } = budget;
      const both = await add(source, checking, {
        date: today,
        amount: -100,
        notes: '#job Train #work #job',
      });
      const target = await source.createTag({ tag: 'work' });
      const merged = await source.createTag({ tag: 'job' });
      await source.mergeTags(target, [merged]);
      expect((await find(source, both)).notes).toBe('#work Train');
      expect((await source.getTags()).map(({ tag }) => tag)).toEqual(['work']);
    });
  });
}
