import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { useReconciledQuestion } from '../shared/useReconciledQuestion';

import { type BulkActions, useBulkActions } from './useBulkActions';

import { type BudgetSource, type Transaction, useTransactions } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { Button } from '@/design-system';
import { renderFeature } from '@/testing/renderFeature';

type Run = (actions: BulkActions, picked: Transaction[]) => Promise<void>;

function BulkButton({ ids, run }: { ids: string[]; run: Run }) {
  const { data } = useTransactions();
  const [dialog, mayChange] = useReconciledQuestion();
  const actions = useBulkActions({ mayChange, onDone: () => undefined });
  const picked = data?.transactions.filter(({ id }) => ids.includes(id)) ?? [];
  return (
    <>
      {dialog}
      <Button
        isDisabled={picked.length === 0}
        onPress={() => void run(actions, picked)}
      >
        Go
      </Button>
    </>
  );
}

describe('useBulkActions', () => {
  let source: BudgetSource;

  const press = async (ids: string[], run: Run) => {
    renderFeature(<BulkButton ids={ids} run={run} />, '/', source);
    const button = await screen.findByRole('button', { name: 'Go' });
    await waitFor(() => expect(button).toHaveProperty('disabled', false));
    await userEvent.click(button);
  };
  const find = async (id: string) =>
    (await source.getTransactions()).find(transaction => transaction.id === id);

  beforeEach(() => {
    source = createSampleBudgetSource({
      budget: 'home',
      storage: createMemoryStorage(),
    });
  });
  afterEach(cleanup);

  it('gives the payee that a rule names, and says how many changed', async () => {
    const [id = ''] = await source.addTransactions('checking', [
      { date: '2026-12-26', amount: -100, notes: 'rename me' },
    ]);
    await source.createRule({
      stage: 'post',
      conditionsOp: 'and',
      conditions: [{ field: 'notes', op: 'contains', value: 'rename me' }],
      actions: [{ op: 'set', field: 'payee_name', value: 'Brand new' }],
    });
    await press([id], (actions, picked) => actions.runRules(picked));
    await screen.findByText('1 transaction changed by your rules');
    const payees = await source.getPayees();
    const payee = payees.find(({ name }) => name === 'Brand new');
    expect(payee).toBeDefined();
    expect((await find(id))?.payee).toBe(payee?.id);
  });

  it('asks before it takes apart a split with a reconciled other side', async () => {
    const payees = await source.getPayees();
    const toSavings = payees.find(payee => payee.transfer_acct === 'savings');
    const [id = ''] = await source.addTransactions('checking', [
      {
        date: '2026-12-26',
        amount: -300,
        subtransactions: [
          { amount: -100 },
          { amount: -200, payee: toSavings?.id },
        ],
      },
    ]);
    const part = (await find(id))?.subtransactions[1];
    await source.updateTransaction(part?.transfer_id ?? '', {
      cleared: true,
      reconciled: true,
    });
    await press([id], (actions, picked) => actions.unsplit(picked));
    await screen.findByText('Change this transfer?');
    expect(await find(id)).toBeDefined();
    await userEvent.click(screen.getByRole('button', { name: 'Change' }));
    await screen.findByText('Split into 2 transactions');
    expect(await find(part?.id ?? '')).toMatchObject({
      transfer_id: part?.transfer_id,
    });
    expect(await find(part?.transfer_id ?? '')).toMatchObject({
      reconciled: true,
    });
  });
});
