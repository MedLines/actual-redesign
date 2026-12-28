import type { AccountSource } from '../../source/accounts';
import type { Account, ImportTransactionsResult } from '../../types';
import {
  createId,
  findById,
  moveBefore,
  requireFreeName,
  updateById,
} from '../collections';
import type { BudgetDocument } from '../document';
import type { DocumentStore } from '../DocumentStore';
import { settleSchedules } from '../schedules/settleSchedules';
import { importTransactions } from '../transactions/importTransactions';
import { TransactionEditor } from '../transactions/TransactionEditor';

import { accountBalance } from './accountBalance';
import { closeAccount, deleteAccount } from './closeAccount';
import { createAccount } from './createAccount';
import { createAccountGroupSource } from './groups';
import { reconcileAccount } from './reconcileAccount';

export function createAccountSource(store: DocumentStore): AccountSource {
  const update = (change: (document: BudgetDocument) => BudgetDocument) =>
    store.update(document => settleSchedules(change(document), store.today));

  return {
    async getAccounts() {
      return [...store.document.accounts];
    },

    async createAccount(account, initialBalance = 0) {
      const id = createId();
      requireFreeName(account.name, [], 'account');
      update(document =>
        createAccount(document, id, account, initialBalance, store.today),
      );
      return id;
    },

    async createAccountWithTransactions(account, transactions, options) {
      const id = createId();
      requireFreeName(account.name, [], 'account');
      let result: ImportTransactionsResult = {
        added: [],
        updated: [],
        outcomes: [],
      };
      update(document => {
        const created = createAccount(document, id, account, 0, store.today);
        const imported = importTransactions(created, id, transactions, options);
        ({ result } = imported);
        return imported.document;
      });
      return { ...result, accountId: id };
    },

    async updateAccount(id, fields) {
      const { offbudget } = findById(store.document.accounts, id);
      update(document => {
        const next = {
          ...document,
          accounts: updateById<Account>(document.accounts, id, fields),
        };
        if (fields.offbudget === undefined || fields.offbudget === offbudget) {
          return next;
        }
        const editor = new TransactionEditor(next);
        for (const row of document.transactions) {
          if (row.account === id) editor.update(row.id, {});
        }
        return editor.finish();
      });
    },

    async closeAccount(id, transferAccountId, transferCategoryId) {
      update(document =>
        closeAccount(
          document,
          id,
          store.today,
          transferAccountId,
          transferCategoryId,
        ),
      );
    },

    async reopenAccount(id) {
      update(document => ({
        ...document,
        accounts: updateById(document.accounts, id, { closed: false }),
      }));
    },

    async deleteAccount(id) {
      findById(store.document.accounts, id);
      update(document => deleteAccount(document, id));
    },

    async getAccountBalance(id, cutoff) {
      findById(store.document.accounts, id);
      return accountBalance(store.document, id, cutoff);
    },

    async moveAccount(id, targetId, accountGroupId) {
      store.update(document => {
        const accounts = moveBefore(document.accounts, id, targetId);
        return {
          ...document,
          accounts:
            accountGroupId === undefined
              ? accounts
              : updateById(accounts, id, { account_group_id: accountGroupId }),
        };
      });
    },

    async reconcileAccount(id, statementBalance) {
      findById(store.document.accounts, id);
      update(document =>
        reconcileAccount(document, id, statementBalance, store.today),
      );
    },

    ...createAccountGroupSource(store),
  };
}
