import { describe, expect, it } from 'vitest';

import {
  createMemoryStorage,
  createSampleBudgetSource,
  type SampleBudgetSourceOptions,
} from '..';
import { readBankFieldMapping } from '../../banks/bankFieldMapping';
import type { BudgetSource } from '../../BudgetSource';
import type { NewLinkedAccount } from '../../source/banks';
import type { BankSyncStatus } from '../../types';

const open = (options: SampleBudgetSourceOptions = {}) =>
  createSampleBudgetSource({ storage: createMemoryStorage(), ...options });

async function accountOf(source: BudgetSource, id: string) {
  const accounts = await source.getAccounts();
  return accounts.find(account => account.id === id);
}

async function externalAccount(source: BudgetSource) {
  const [external] = await source.getExternalAccounts(
    'goCardless',
    'nordhaven-bank',
  );
  if (!external) throw new Error('The bank has no accounts');
  return external;
}

async function linkNew(source: BudgetSource, newAccount: NewLinkedAccount) {
  const external = await externalAccount(source);
  const id = await source.linkAccount('goCardless', external, { newAccount });
  const transactions = await source.getTransactions(id);
  return {
    id,
    external,
    balance: await source.getAccountBalance(id),
    start: transactions.find(entry => entry.starting_balance_flag),
    fromBank: transactions.filter(entry => !entry.starting_balance_flag),
  };
}

describe('bank sync', () => {
  it('brings new transactions once, and says which bank wants attention', async () => {
    const source = open();
    const first = await source.runBankSync();
    expect(first.updatedAccounts).toEqual(['checking']);
    expect(first.newTransactions).toHaveLength(3);
    expect(first.errors).toMatchObject([
      { accountId: 'credit-card', type: 'attention-required' },
    ]);
    const second = await source.runBankSync({ accountId: 'checking' });
    expect(second.newTransactions).toEqual([]);
  });

  it.each<[BankSyncStatus, boolean]>([
    ['attention-required', true],
    ['timed-out', true],
    ['server-down', true],
    ['reauth-required', false],
    ['rate-limit-exceeded', false],
    ['account-missing', false],
    ['not-configured', false],
    ['failed', false],
  ])('after %s, trying one account again works: %s', async (status, works) => {
    const source = open({ bankProblem: status });
    const all = await source.runBankSync();
    expect(all.errors).toMatchObject([
      { accountId: 'credit-card', type: status },
    ]);
    const { errors } = await source.runBankSync({ accountId: 'credit-card' });
    expect(errors).toHaveLength(works ? 0 : 1);
    expect((await accountOf(source, 'credit-card'))?.bank_sync_status).toBe(
      works ? 'ok' : status,
    );
  });

  it('syncs again once the account is linked again', async () => {
    const source = open({ bankProblem: 'reauth-required' });
    const external = await externalAccount(source);
    await source.linkAccount('goCardless', external, {
      accountId: 'credit-card',
    });
    const { errors } = await source.runBankSync();
    expect(errors).toEqual([]);
  });

  it('syncs again once the missing keys are filled in', async () => {
    const source = open({ bankProblem: 'not-configured' });
    await source.configureBankProvider('simpleFin', { setupToken: 'token' });
    const { errors } = await source.runBankSync();
    expect(errors).toEqual([]);
  });

  it('fills the fields with the ones chosen for the account', async () => {
    const source = open();
    const mapping = readBankFieldMapping();
    await source.setPreference(
      'custom-sync-mappings-checking',
      JSON.stringify({
        ...mapping,
        payment: {
          date: 'valueDate',
          payee: 'remittanceInformationUnstructured',
          notes: 'payeeName',
        },
      }),
    );
    const { newTransactions } = await source.runBankSync({
      accountId: 'checking',
    });
    const all = await source.getTransactions('checking');
    const added = all.filter(({ id }) => newTransactions.includes(id));
    expect(added).toContainEqual(
      expect.objectContaining({
        amount: -1290,
        date: '2026-12-25',
        imported_payee: 'Card payment BEAN YARD 2210',
        notes: 'BEAN YARD 2210',
      }),
    );
  });
});

describe('linking a new account', () => {
  it('ends at the balance the bank has', async () => {
    const source = open();
    const linked = await linkNew(source, { offbudget: false });
    expect(linked.balance).toBe(linked.external.balance);
    expect(linked.fromBank).toHaveLength(3);
    expect(linked.start?.date).toBe('2026-12-25');
  });

  it('starts on the day and with the balance that were given', async () => {
    const source = open();
    const linked = await linkNew(source, {
      offbudget: false,
      startingDate: '2026-12-26',
      startingBalance: 0,
    });
    expect(linked.start).toMatchObject({ date: '2026-12-26', amount: 0 });
    expect(linked.fromBank.map(({ amount }) => amount)).toEqual([-1290]);
    const later = await source.runBankSync({ accountId: linked.id });
    expect(later.newTransactions).toEqual([]);
  });

  it('knows its account at the bank until it is unlinked', async () => {
    const source = open();
    const { id, external } = await linkNew(source, { offbudget: true });
    expect((await accountOf(source, id))?.account_id).toBe(external.id);
    await source.unlinkAccount(id);
    expect(await accountOf(source, id)).toMatchObject({
      account_id: null,
      bankName: null,
    });
  });
});

describe('readBankFieldMapping', () => {
  it('has a default for what is missing or cannot be read', () => {
    const usual = { date: 'date', payee: 'payeeName', notes: 'notes' };
    const both = { payment: usual, deposit: usual };
    expect(readBankFieldMapping()).toEqual(both);
    expect(readBankFieldMapping('{')).toEqual(both);
    expect(readBankFieldMapping('{"deposit":{"date":"valueDate"}}')).toEqual({
      payment: usual,
      deposit: { ...usual, date: 'valueDate' },
    });
  });
});
