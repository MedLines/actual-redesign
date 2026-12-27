import { Route, Routes } from 'react-router';

import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { AccountPage } from './AccountPage';
import { TransactionDialog } from './dialog/TransactionDialog';

import type { BudgetSource } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { asReadOnly, renderFeature } from '@/testing/renderFeature';

const homeBudget = () =>
  createSampleBudgetSource({ budget: 'home', storage: createMemoryStorage() });

const showSavings = (source: BudgetSource, search = '') =>
  renderFeature(
    <Routes>
      <Route path="/accounts/:accountId" element={<AccountPage />} />
    </Routes>,
    `/accounts/savings${search}`,
    source,
  );

const withAmount = async (
  source: BudgetSource,
  accountId: string,
  amount: number,
) =>
  (await source.getTransactions(accountId)).filter(
    transaction => transaction.amount === amount,
  );

const lockedCount = async (source: BudgetSource) =>
  (await source.getTransactions('savings')).filter(
    ({ reconciled }) => reconciled,
  ).length;

async function choose(
  user: UserEvent,
  form: HTMLElement,
  field: string,
  option: string,
) {
  const input = await within(form).findByRole('combobox', { name: field });
  await user.click(input);
  fireEvent.change(input, { target: { value: option } });
  await user.keyboard('{Enter}');
  await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
}

describe('AccountPage', () => {
  afterEach(cleanup);

  it('only shows an account of a budget that cannot be changed', async () => {
    const source = asReadOnly(homeBudget());
    showSavings(source);
    await waitFor(() =>
      expect(screen.getAllByRole('row').length).toBeGreaterThan(2),
    );
    expect(screen.getByRole('button', { name: 'Filter' })).toBeDefined();
    expect(screen.queryAllByRole('checkbox')).toEqual([]);
    for (const action of ['Add transaction', 'Reconcile']) {
      expect(screen.queryByRole('button', { name: action })).toBeNull();
    }
    fireEvent.keyDown(document.body, { key: 't' });
    expect(screen.queryByRole('form')).toBeNull();
  });

  it('adds a transfer to both accounts and changes both', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    showSavings(source);
    await screen.findAllByRole('row');
    await user.click(screen.getByRole('button', { name: 'Add transaction' }));
    const row = await screen.findByRole('form', { name: 'Add transaction' });
    await choose(user, row, 'Payee', 'Checking');
    await user.type(
      within(row).getByRole('textbox', { name: 'Payment' }),
      '50.01',
    );
    await user.click(within(row).getByRole('button', { name: 'Add' }));

    await waitFor(async () =>
      expect(await withAmount(source, 'checking', 5001)).toHaveLength(1),
    );
    const [from] = await withAmount(source, 'savings', -5001);
    const [to] = await withAmount(source, 'checking', 5001);
    expect(from?.transfer_id).toBe(to?.id);
    expect(to?.transfer_id).toBe(from?.id);

    // The next one starts with the list of payees open.
    await user.keyboard('{Escape}');
    const added = await screen.findByRole('row', {
      name: /Checking.*50\.01/,
    });
    await user.click(within(added).getByText('50.01'));
    const edited = await screen.findByRole('form', {
      name: 'Change this transaction',
    });
    const payment = within(edited).getByRole('textbox', { name: 'Payment' });
    await user.clear(payment);
    await user.type(payment, '75.02');
    await user.click(within(edited).getByRole('button', { name: 'Save' }));
    await waitFor(async () =>
      expect(await withAmount(source, 'checking', 7502)).toHaveLength(1),
    );
    expect(await withAmount(source, 'checking', 5001)).toHaveLength(0);
  });

  it('adds a split whose parts make up the whole', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    renderFeature(
      <TransactionDialog />,
      '/accounts/checking?dialog=transaction',
      source,
    );
    const dialog = await screen.findByRole('dialog');
    const field = (name: string | RegExp) =>
      within(dialog).getByRole('textbox', { name });
    await user.type(field(/^Amount/), '100.01');
    await choose(user, dialog, 'Payee', 'Lidl');
    await user.click(
      within(dialog).getByRole('button', { name: 'Split between categories' }),
    );
    await choose(user, dialog, 'Category for part 1', 'Groceries');
    await user.type(field('Amount for part 1'), '60');
    await choose(user, dialog, 'Category for part 2', 'Gifts');
    const add = within(dialog).getByRole('button', { name: 'Add transaction' });
    await user.click(add);
    expect(await withAmount(source, 'checking', -10_001)).toHaveLength(0);

    await user.click(
      within(dialog).getByRole('button', { name: 'Spread the rest' }),
    );
    await user.click(add);
    await waitFor(async () =>
      expect(await withAmount(source, 'checking', -10_001)).toHaveLength(1),
    );
    const [whole] = await withAmount(source, 'checking', -10_001);
    expect(whole?.is_parent).toBe(true);
    expect(whole?.subtransactions.map(({ amount }) => amount)).toEqual([
      -6000, -4001,
    ]);
  });

  it('locks what the bank confirms, and Undo goes back to comparing', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const cleared = (await source.getTransactions('savings'))
      .filter(transaction => transaction.cleared)
      .reduce((sum, { amount }) => sum + amount, 0);
    showSavings(source, `?reconcile=${cleared}`);
    await screen.findByText('All matched');
    const before = await lockedCount(source);
    await user.click(screen.getByRole('button', { name: 'Lock transactions' }));

    await screen.findByText('The cleared transactions are locked');
    expect(await lockedCount(source)).toBeGreaterThan(before);
    await waitFor(() => expect(screen.queryByText('All matched')).toBeNull());

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await screen.findByText('All matched');
    await waitFor(async () => expect(await lockedCount(source)).toBe(before));
  });
});
