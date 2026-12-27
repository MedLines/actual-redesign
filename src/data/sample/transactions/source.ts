import type { TransactionSource } from '../../source/transactions';
import type { ImportTransactionsResult } from '../../types';
import { findById } from '../collections';
import type { BudgetDocument } from '../document';
import type { DocumentStore } from '../DocumentStore';
import { joinSplits } from '../lookups';
import { settleSchedules } from '../schedules/settleSchedules';

import { addTransactions } from './addTransactions';
import { applyRules } from './applyRules';
import { changeTransactions } from './changeTransactions';
import { duplicateTransactions } from './duplicateTransactions';
import { importTransactions } from './importTransactions';
import { linkAsTransfer } from './linkAsTransfer';
import { mergeTransactions } from './mergeTransactions';
import { repairTransactions } from './repairTransactions';
import { sampleImportFile } from './sampleImportFile';
import { makeSplitTransaction, unsplitTransactions } from './splitTransactions';
import { testRules } from './testRules';

export function createTransactionSource(
  store: DocumentStore,
): TransactionSource {
  const update = (change: (document: BudgetDocument) => BudgetDocument) =>
    store.update(document => settleSchedules(change(document), store.today));

  return {
    async getTransactions(accountId, startDate = '', endDate = '9999-12-31') {
      return joinSplits(
        store.document.transactions.filter(
          ({ account, date }) =>
            (accountId === undefined || account === accountId) &&
            date >= startDate &&
            date <= endDate,
        ),
      );
    },

    async addTransactions(accountId, transactions, options) {
      findById(store.document.accounts, accountId);
      let ids: string[] = [];
      update(document => {
        const added = addTransactions(
          document,
          accountId,
          transactions,
          options,
        );
        ({ ids } = added);
        return added.document;
      });
      return ids;
    },

    async importTransactions(accountId, transactions, options = {}) {
      findById(store.document.accounts, accountId);
      if (options.dryRun) {
        const { document } = store;
        return importTransactions(document, accountId, transactions, options)
          .result;
      }
      let result: ImportTransactionsResult = {
        added: [],
        updated: [],
        outcomes: [],
      };
      update(document => {
        const imported = importTransactions(
          document,
          accountId,
          transactions,
          options,
        );
        ({ result } = imported);
        return imported.document;
      });
      return result;
    },

    async updateTransaction(id, fields) {
      findById(store.document.transactions, id);
      update(document =>
        changeTransactions(document, { updated: [{ ...fields, id }] }),
      );
    },

    async deleteTransaction(id) {
      findById(store.document.transactions, id);
      update(document => changeTransactions(document, { deleted: [id] }));
    },

    async mergeTransactions(ids) {
      let mergedId = '';
      update(document => {
        const merged = mergeTransactions(document, ids);
        mergedId = merged.id;
        return merged.document;
      });
      return mergedId;
    },

    async batchUpdateTransactions(changes) {
      update(document => changeTransactions(document, changes));
    },

    async duplicateTransactions(ids) {
      let copies: string[] = [];
      update(document => {
        const duplicated = duplicateTransactions(document, ids);
        copies = duplicated.ids;
        return duplicated.document;
      });
      return copies;
    },

    async linkAsTransfer(ids) {
      update(document => linkAsTransfer(document, ids));
    },

    async makeSplitTransaction(ids) {
      let splitId = '';
      update(document => {
        const made = makeSplitTransaction(document, ids);
        splitId = made.id;
        return made.document;
      });
      return splitId;
    },

    async unsplitTransactions(ids) {
      let parts: string[] = [];
      update(document => {
        const unsplit = unsplitTransactions(document, ids);
        parts = unsplit.ids;
        return unsplit.document;
      });
      return parts;
    },

    async applyRules(ids) {
      let changed: string[] = [];
      update(document => {
        const applied = applyRules(document, ids);
        changed = applied.ids;
        return applied.document;
      });
      return changed;
    },

    async getSampleImportFile(accountId) {
      return sampleImportFile(store.document, accountId, store.today);
    },

    async repairTransactions() {
      const { document, repaired } = repairTransactions(store.document);
      update(() => document);
      return repaired;
    },

    async runRules(accountId, transaction) {
      return testRules(store.document, accountId, transaction).transaction;
    },

    async testRules(accountId, transaction) {
      return testRules(store.document, accountId, transaction);
    },
  };
}
