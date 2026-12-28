import { BudgetSourceError } from '../../BudgetSourceError';
import type { ImportTransactionsResult, NewAccount } from '../../types';
import type { Send } from '../engine';

import { compareRows } from './compareRows';
import { writeRows } from './rows';
import type { Writes } from './writes';

const cents = 100;

async function create(send: Send, account: NewAccount, initialBalance = 0) {
  const { name, offbudget = false, account_group_id } = account;
  const id = await send('account-create', {
    name: name.trim(),
    balance: initialBalance / cents,
    offBudget: offbudget,
  });
  if (account_group_id) await send('account-update', { id, account_group_id });
  return id;
}

export const accountWrites = {
  createAccount: {
    waits: true,
    rereads: true,
    run: ({ send }, account, initialBalance) =>
      create(send, account, initialBalance),
  },
  createAccountWithTransactions: {
    waits: true,
    rereads: true,
    run: async (change, account) => {
      const { send, before, after, answer } = change;
      const accountId = await create(send, account);
      const ours = compareRows(before.accounts, after.accounts).added[0]?.id;
      // Actual made the account and its payee, under ids of its own.
      await writeRows({
        ...change,
        after: {
          ...after,
          payees: after.payees.filter(
            ({ transfer_acct }) => transfer_acct !== ours,
          ),
          transactions: after.transactions.map(row =>
            row.account === ours ? { ...row, account: accountId } : row,
          ),
        },
      });
      return { ...((await answer) as ImportTransactionsResult), accountId };
    },
  },
  updateAccount: {
    run: async ({ send }, id, { offbudget, ...fields }) => {
      if (offbudget !== undefined) {
        throw new BudgetSourceError(
          'not-supported',
          'Actual keeps an account on or off budget',
        );
      }
      await send('account-update', { id, ...fields });
    },
  },
  closeAccount: {
    waits: true,
    rereads: true,
    run: async ({ send }, id, transferAccountId, categoryId) => {
      await send('account-close', { id, transferAccountId, categoryId });
    },
  },
  reopenAccount: {
    run: async ({ send }, id) => {
      await send('account-reopen', { id });
    },
  },
  deleteAccount: {
    rereads: true,
    run: async ({ send }, id) => {
      await send('account-close', { id, forced: true });
    },
  },
  moveAccount: {
    run: async ({ send }, id, targetId, accountGroupId) => {
      await send('account-move', { id, targetId, accountGroupId });
    },
  },
  reconcileAccount: {
    run: async (change, id) => {
      await writeRows(change);
      const account = change.after.accounts.find(item => item.id === id);
      const { last_reconciled = null } = account ?? {};
      await change.send('account-update', { id, last_reconciled });
    },
  },
  createAccountGroup: {
    waits: true,
    run: ({ send }, { name }) => send('account-group-create', { name }),
  },
  updateAccountGroup: {
    run: async ({ send, after }, id) => {
      const group = after.accountGroups.find(item => item.id === id);
      await send('account-group-update', { id, name: group?.name ?? '' });
    },
  },
  deleteAccountGroup: {
    run: async ({ send }, id) => {
      await send('account-group-delete', { id });
    },
  },
  moveAccountGroup: {
    run: async ({ send }, id, targetId) => {
      await send('account-group-move', { id, targetId });
    },
  },
} satisfies Writes;
