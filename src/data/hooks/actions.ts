import { useMemo } from 'react';

import { useMutation } from '@tanstack/react-query';

import type { BudgetSource } from '../BudgetSource';
import type { ImportFile, UndoState } from '../types';

import {
  useBudgetSource,
  useIsFromActual,
  useSourceQuery,
} from './BudgetSourceContext';

type AsyncMethod = NonNullable<
  {
    [Name in keyof BudgetSource]: BudgetSource[Name] extends (
      ...args: never[]
    ) => Promise<unknown>
      ? Name
      : never;
  }[keyof BudgetSource]
>;

/**
 * Makes a hook that gives some of the source's methods. They keep working when
 * they are passed around, and reject with a `BudgetSourceError` when refused.
 */
function createActionsHook<Name extends AsyncMethod>(names: readonly Name[]) {
  return function useActions(): Pick<BudgetSource, Name> {
    const { source } = useBudgetSource();
    return useMemo(
      () =>
        Object.fromEntries(
          names.map(name => [name, source[name].bind(source)]),
        ) as Pick<BudgetSource, Name>,
      [source],
    );
  };
}

export const useAccountActions = createActionsHook([
  'createAccount',
  'createAccountWithTransactions',
  'updateAccount',
  'closeAccount',
  'reopenAccount',
  'deleteAccount',
  'moveAccount',
  'reconcileAccount',
  'getAccountBalance',
  'createAccountGroup',
  'updateAccountGroup',
  'deleteAccountGroup',
  'moveAccountGroup',
]);

export const useBudgetActions = createActionsHook([
  'setBudgetAmount',
  'setBudgetCarryover',
  'holdBudgetForNextMonth',
  'resetBudgetHold',
  'applyBudgetAction',
  'resetBudgetCache',
  'coverOverspending',
  'coverOverbudgeted',
  'transferAvailable',
  'transferBudget',
]);

export const useCategoryActions = createActionsHook([
  'createCategoryGroup',
  'updateCategoryGroup',
  'deleteCategoryGroup',
  'moveCategoryGroup',
  'createCategory',
  'updateCategory',
  'deleteCategory',
  'mustTransferCategories',
  'moveCategory',
  'sortCategories',
]);

export const useTransactionActions = createActionsHook([
  'addTransactions',
  'importTransactions',
  'updateTransaction',
  'deleteTransaction',
  'mergeTransactions',
  'batchUpdateTransactions',
  'duplicateTransactions',
  'linkAsTransfer',
  'makeSplitTransaction',
  'unsplitTransactions',
  'applyRules',
  'repairTransactions',
  'runRules',
]);

export const usePayeeActions = createActionsHook([
  'createPayee',
  'updatePayee',
  'deletePayee',
  'mergePayees',
  'learnPayeeNames',
]);

export const useTagActions = createActionsHook([
  'createTag',
  'updateTag',
  'deleteTag',
  'mergeTags',
  'discoverTags',
]);

export const useNoteActions = createActionsHook(['updateNote']);

export const useRuleActions = createActionsHook([
  'createRule',
  'updateRule',
  'deleteRule',
  'previewRule',
  'applyRule',
]);

export const useScheduleActions = createActionsHook([
  'createSchedule',
  'updateSchedule',
  'deleteSchedule',
  'skipNextDate',
  'postScheduledTransaction',
  'moveSchedule',
]);

export const useFilterActions = createActionsHook([
  'createFilter',
  'updateFilter',
  'deleteFilter',
]);

export const useCustomReportActions = createActionsHook([
  'createCustomReport',
  'updateCustomReport',
  'deleteCustomReport',
]);

export const useDashboardActions = createActionsHook([
  'createDashboardPage',
  'renameDashboardPage',
  'deleteDashboardPage',
  'resetDashboardPage',
  'moveDashboardPage',
  'addDashboardWidget',
  'updateDashboardWidget',
  'updateDashboard',
  'removeDashboardWidget',
  'copyDashboardWidget',
]);

export const usePreferenceActions = createActionsHook([
  'setPreference',
  'setDevicePreferences',
]);

export const useFileActions = createActionsHook([
  'loadBudget',
  'downloadBudget',
  'createBudget',
  'closeBudget',
  'renameBudget',
  'duplicateBudget',
  'deleteBudget',
  'importBudget',
  'exportBudget',
  'createBackup',
  'loadBackup',
]);

export const useServerActions = createActionsHook([
  'sync',
  'setServer',
  'createPassword',
  'signIn',
  'signInWithOpenId',
  'signOut',
  'changePassword',
  'createEncryptionKey',
  'unlockEncryption',
  'uploadBudget',
  'repairSync',
  'resetSync',
  'revertToServer',
]);

export const useBankActions = createActionsHook([
  'runBankSync',
  'configureBankProvider',
  'resetBankProvider',
  'startBankAuthorization',
  'linkAccount',
  'unlinkAccount',
]);

/** Starts the sample again, `null` when the budgets are real. */
export function useSampleReset(): (() => Promise<void>) | null {
  const { source } = useBudgetSource();
  return useMemo(() => source.resetSample?.bind(source) ?? null, [source]);
}

/** Goes back to the sample, `null` unless a budget from Actual is open. */
export function useReturnToSample(): (() => Promise<void>) | null {
  const { source } = useBudgetSource();
  const isFromActual = useIsFromActual();
  return isFromActual ? (source.returnToSample ?? null) : null;
}

/** Moves a budget here from the tab that has it open. */
export function useTakeOver(): (budgetId?: string) => Promise<void> {
  const { source } = useBudgetSource();
  return async budgetId => source.takeOverBudget?.(budgetId);
}

/** Gives a file to try the import with, `null` when the budgets are real. */
export function useSampleImportFile():
  | ((accountId: string | null) => Promise<ImportFile>)
  | null {
  const { source } = useBudgetSource();
  const isFromActual = useIsFromActual();
  return isFromActual ? null : (source.getSampleImportFile ?? null);
}

/** Runs several writes as one change, with one step to undo them all. */
export const useBatch = createActionsHook(['batchBudgetUpdates']);

/**
 * Follows a write from start to end, for a button that waits or a form that
 * shows what was refused: `const save = usePending(actions.createCategory)`.
 */
export function usePending<Args extends unknown[], Result>(
  action: (...args: Args) => Promise<Result>,
) {
  const { mutateAsync, isPending, error, reset } = useMutation({
    mutationFn: (args: Args) => action(...args),
  });
  return {
    /** Does the write. Rejects when it is refused, and keeps the `error`. */
    run: (...args: Args) => mutateAsync(args),
    isPending,
    error,
    reset,
  };
}

const nothingToUndo: UndoState = { canUndo: false, canRedo: false };

/** Takes back the last change. For a part that asks only once whether there is one. */
export function useUndoAction() {
  const { source } = useBudgetSource();
  return useMemo(
    () => ({
      undo: () => source.undo(),
      canUndo: async () => (await source.getUndoState()).canUndo,
    }),
    [source],
  );
}

export function useUndo() {
  const { source } = useBudgetSource();
  const { data = nothingToUndo } = useSourceQuery<UndoState>({
    key: ['undo-state'],
    kinds: ['history'],
    read: () => source.getUndoState(),
  });
  return useMemo(
    () => ({
      ...data,
      undo: () => source.undo(),
      redo: () => source.redo(),
    }),
    [data, source],
  );
}
