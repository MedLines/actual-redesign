import {
  cleanup,
  configure,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { TransactionDialog } from './TransactionDialog';

import type { BudgetSource, RuleAction, RuleCondition } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

// A whole form takes a while when the machine is busy.
configure({ asyncUtilTimeout: 5000 });

describe('AddTransactionDialog', () => {
  let source: BudgetSource;

  const addRule = (condition: RuleCondition, ...actions: RuleAction[]) =>
    source.createRule({
      stage: null,
      conditionsOp: 'and',
      conditions: [condition],
      actions,
    });
  const openForm = async () => {
    renderFeature(
      <TransactionDialog />,
      '/accounts/checking?dialog=transaction',
      source,
    );
    return within(await screen.findByRole('dialog'));
  };
  const withAmount = async (amount: number) =>
    (await source.getTransactions('checking')).find(
      transaction => transaction.amount === amount,
    );

  beforeEach(() => {
    source = createSampleBudgetSource({
      budget: 'home',
      storage: createMemoryStorage(),
    });
  });
  afterEach(cleanup);

  it('runs the rules on the notes when the field is left', async () => {
    await addRule(
      { field: 'notes', op: 'contains', value: 'birthday' },
      { op: 'set', field: 'category', value: 'groceries' },
    );
    const user = userEvent.setup();
    const form = await openForm();
    const category = form.getByRole('combobox', { name: 'Category' });
    await user.type(form.getByRole('textbox', { name: 'Notes' }), 'birthday');
    expect(category).toHaveProperty('value', '');
    await user.tab();
    await waitFor(() => expect(category).toHaveProperty('value', 'Groceries'));
  });

  it('lets the rules finish when Enter adds it', async () => {
    await addRule(
      { field: 'amount', op: 'is', value: -7777 },
      { op: 'set', field: 'payee_name', value: 'Brand new' },
      { op: 'append-notes', value: '#ruled' },
    );
    const user = userEvent.setup();
    const form = await openForm();
    await user.type(
      form.getByRole('textbox', { name: /^Amount/ }),
      '77.77{Enter}',
    );
    await waitFor(async () =>
      expect(await withAmount(-7777)).toMatchObject({ notes: '#ruled' }),
    );
    const payees = await source.getPayees();
    expect(payees.find(({ name }) => name === 'Brand new')?.id).toBe(
      (await withAmount(-7777))?.payee,
    );
  });

  it('makes a schedule that adds the transaction when it is due', async () => {
    const user = userEvent.setup();
    const before = await source.getSchedules();
    const form = await openForm();
    await user.type(form.getByRole('textbox', { name: /^Amount/ }), '12.34');
    const date = form.getByRole('textbox', { name: 'Date' });
    await user.clear(date);
    await user.type(date, '2027-01-15');
    await user.click(form.getByRole('button', { name: 'Add transaction' }));
    await user.click(
      await screen.findByRole('button', { name: 'Make a schedule' }),
    );
    await waitFor(async () =>
      expect(await source.getSchedules()).toHaveLength(before.length + 1),
    );
    const known = new Set(before.map(({ id }) => id));
    const made = (await source.getSchedules()).find(({ id }) => !known.has(id));
    expect(made).toMatchObject({
      next_date: '2027-01-15',
      posts_transaction: true,
    });
  });
});
