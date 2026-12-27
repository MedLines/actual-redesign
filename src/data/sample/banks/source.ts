import { BudgetSourceError } from '../../BudgetSourceError';
import type { BankSource, NewLinkedAccount } from '../../source/banks';
import type {
  Account,
  BankSyncProvider,
  BankSyncResult,
  ExternalAccount,
} from '../../types';
import {
  addStartingBalance,
  createAccount,
  notLinked,
} from '../accounts/createAccount';
import { createId, findById, updateById } from '../collections';
import type { BudgetDocument } from '../document';
import type { DocumentStore } from '../DocumentStore';
import { settleSchedules } from '../schedules/settleSchedules';
import type { SampleStorage } from '../storage';

import { bankFeed } from './bankFeed';
import {
  banks,
  configuredAtFirst,
  externalAccounts,
  providers,
} from './providers';
import { setBankStatus } from './setBankStatus';
import { syncAccount } from './syncAccount';
import { syncErrorOf } from './syncProblems';

const CONFIGURED = 'bank-providers';

type BankSourceOptions = {
  store: DocumentStore;
  storage: SampleStorage;
  now: () => number;
};

/** Creates the account with what it held before the bank's transactions. */
function createLinkedAccount(
  document: BudgetDocument,
  id: string,
  { name, balance }: ExternalAccount,
  { offbudget, startingDate = '', startingBalance }: NewLinkedAccount,
  today: string,
): BudgetDocument {
  const recent = bankFeed(id, today)
    .map(({ amount, fields: { date = today } }) => ({ amount, date }))
    .filter(({ date }) => date >= startingDate);
  const before = recent.reduce((rest, { amount }) => rest - amount, balance);
  return addStartingBalance(
    createAccount(document, id, { name, offbudget }, 0, today),
    id,
    startingBalance ?? before,
    startingDate || (recent.at(-1)?.date ?? today),
  );
}

export function createBankSource({
  store,
  storage,
  now,
}: BankSourceOptions): BankSource {
  const { today } = store;
  const configured = () =>
    storage.read<BankSyncProvider[]>(CONFIGURED) ?? configuredAtFirst;
  const setConfigured = (next: BankSyncProvider[]) => {
    storage.write(CONFIGURED, next);
    store.notify(new Set(['banks']));
  };
  const requireConfigured = (provider: BankSyncProvider) => {
    if (!configured().includes(provider)) {
      throw new BudgetSourceError('not-supported', `Set up ${provider} first`);
    }
  };
  const sync = (
    accounts: readonly Account[],
    isRetry: boolean,
  ): BankSyncResult => {
    const errors = accounts.flatMap(
      account => syncErrorOf(account, isRetry) ?? [],
    );
    const refused = new Set(errors.map(({ accountId }) => accountId));
    const updates = accounts.filter(({ id }) => !refused.has(id));
    const result: BankSyncResult = {
      newTransactions: [],
      matchedTransactions: [],
      updatedAccounts: [],
      errors,
    };
    if (updates.length === 0) return result;
    store.update(document =>
      settleSchedules(
        updates.reduce((next, { id }) => {
          const synced = syncAccount(next, id, today, now());
          result.newTransactions.push(...synced.added);
          result.matchedTransactions.push(...synced.updated);
          result.updatedAccounts.push(id);
          return synced.document;
        }, document),
        today,
      ),
    );
    return result;
  };

  return {
    async runBankSync({ accountId } = {}) {
      const linked = store.document.accounts.filter(
        ({ id, closed, account_sync_source }) =>
          account_sync_source !== null &&
          !closed &&
          (accountId === undefined || id === accountId),
      );
      return sync(linked, accountId !== undefined);
    },

    async getBankProviders() {
      const ready = configured();
      return providers.map(setup => ({
        ...setup,
        configured: ready.includes(setup.provider),
      }));
    },

    async configureBankProvider(provider, credentials) {
      const wanted = providers.find(setup => setup.provider === provider);
      if (wanted?.credentials.some(name => !credentials[name]?.trim())) {
        throw new BudgetSourceError('invalid-value', 'A key is missing');
      }
      setConfigured([...new Set([...configured(), provider])]);
      const waiting = store.document.accounts.filter(
        ({ account_sync_source, bank_sync_status }) =>
          account_sync_source === provider &&
          bank_sync_status === 'not-configured',
      );
      for (const { id } of waiting) setBankStatus(store, id, 'ok');
    },

    async resetBankProvider(provider) {
      setConfigured(configured().filter(other => other !== provider));
    },

    async getBanks(provider) {
      requireConfigured(provider);
      return banks;
    },

    async startBankAuthorization(provider, bankId) {
      requireConfigured(provider);
      return { requisitionId: bankId, link: null };
    },

    async getExternalAccounts(provider, requisitionId) {
      requireConfigured(provider);
      const bankName = banks.find(({ id }) => id === requisitionId)?.name;
      return externalAccounts.filter(
        account => bankName === undefined || account.bankName === bankName,
      );
    },

    async linkAccount(provider, external, target) {
      requireConfigured(provider);
      const isNew = 'newAccount' in target;
      const id = isNew ? createId() : target.accountId;
      await store.batch(async () => {
        store.update(document => {
          const base = isNew
            ? createLinkedAccount(
                document,
                id,
                external,
                target.newAccount,
                today,
              )
            : document;
          return {
            ...base,
            accounts: updateById(base.accounts, id, {
              account_sync_source: provider,
              account_id: external.id,
              bankName: external.bankName,
              mask: external.mask,
              balance_current: external.balance,
              bank_sync_status: 'ok',
            }),
          };
        });
        sync([findById(store.document.accounts, id)], false);
      });
      return id;
    },

    async unlinkAccount(accountId) {
      store.update(document => ({
        ...document,
        accounts: updateById(document.accounts, accountId, notLinked),
      }));
    },
  };
}
