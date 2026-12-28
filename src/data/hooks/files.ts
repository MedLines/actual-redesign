import type {
  AppVersion,
  Backup,
  Bank,
  BankProviderStatus,
  BankSyncProvider,
  BudgetFile,
  EncryptionStatus,
  ExternalAccount,
  SaveState,
  ServerStatus,
  SyncStatus,
} from '../types';

import { useSourceQuery } from './BudgetSourceContext';

/** Every budget on this device and on the server. */
export function useBudgetFiles() {
  return useSourceQuery<BudgetFile[]>({
    key: ['budget-files'],
    kinds: ['files', 'server'],
    read: source => source.getBudgets(),
  });
}

/** The open budget, `null` when none is. */
export function useCurrentBudget() {
  return useSourceQuery<BudgetFile | null>({
    key: ['current-budget'],
    kinds: ['files', 'server'],
    read: source => source.getCurrentBudget(),
  });
}

/** Whether this device has the latest changes, and why not. */
export function useSaveState() {
  return useSourceQuery<SaveState>({
    key: ['save-state'],
    kinds: ['history', 'files', 'device-preferences'],
    read: source => source.getSaveState(),
  });
}

export function useBackups(budgetId: string) {
  return useSourceQuery<Backup[]>({
    key: ['backups', budgetId],
    kinds: ['files'],
    read: source => source.getBackups(budgetId),
  });
}

export function useServerStatus() {
  return useSourceQuery<ServerStatus>({
    key: ['server-status'],
    kinds: ['server'],
    read: source => source.getServerStatus(),
  });
}

/** How syncing goes, and what fixes it when it stopped. */
export function useSyncStatus() {
  return useSourceQuery<SyncStatus>({
    key: ['sync-status'],
    kinds: ['server', 'files'],
    read: source => source.getSyncStatus(),
  });
}

export function useEncryptionStatus() {
  return useSourceQuery<EncryptionStatus>({
    key: ['encryption-status'],
    kinds: ['server', 'files'],
    read: source => source.getEncryptionStatus(),
  });
}

export function useAppVersion() {
  return useSourceQuery<AppVersion>({
    key: ['app-version'],
    kinds: ['server'],
    read: source => source.getAppVersion(),
  });
}

/** The services that fetch transactions from banks, and which are set up. */
export function useBankProviders() {
  return useSourceQuery<BankProviderStatus[]>({
    key: ['bank-providers'],
    kinds: ['banks'],
    read: source => source.getBankProviders(),
  });
}

/** Asks nothing until a country is picked, for providers that need one. */
export function useBanks(
  provider: BankSyncProvider,
  country?: string,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useSourceQuery<Bank[]>(
    {
      key: ['banks', provider, country],
      kinds: ['banks'],
      read: source => source.getBanks(provider, country),
    },
    { enabled },
  );
}

/** The accounts at the bank, once it gave access. */
export function useExternalAccounts(
  provider: BankSyncProvider,
  requisitionId?: string,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useSourceQuery<ExternalAccount[]>(
    {
      key: ['external-accounts', provider, requisitionId],
      kinds: ['banks'],
      read: source => source.getExternalAccounts(provider, requisitionId),
    },
    { enabled },
  );
}
