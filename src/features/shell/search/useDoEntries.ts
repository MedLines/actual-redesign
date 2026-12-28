import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { useHistorySteps } from '../shortcuts/useHistorySteps';
import { useHiddenAmounts } from '../sidebar/useHiddenAmounts';

import type { SearchEntry } from './searchTypes';

import { useHasBanks, useIsReadOnly } from '@/data';
import { useIsPhone } from '@/design-system';
import { useSyncBanks } from '@/features/sync';
import { useAddTransaction } from '@/features/transactions';
import { paths, useDialog } from '@/navigation';

type DoEntry = SearchEntry & {
  /** Offered before anything is typed. */
  isCommon?: boolean;
  /** Not offered for a budget that is only there to look at. */
  changesBudget?: boolean;
};

/** What you can do from anywhere. */
export function useDoEntries(): DoEntry[] {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const addTransaction = useAddTransaction();
  const { syncBanks } = useSyncBanks();
  const hiddenAmounts = useHiddenAmounts();
  const { undo, redo } = useHistorySteps();
  const addAccount = useDialog('add-account');
  const shortcuts = useDialog('shortcuts');
  const tour = useDialog('tour');
  const goTo = (path: string) => () => void navigate(path);

  const isPhone = useIsPhone();
  const isReadOnly = useIsReadOnly();
  const hasBanks = useHasBanks();

  const entries: DoEntry[] = [
    {
      id: 'do-add-transaction',
      changesBudget: true,
      label: t('Add transaction'),
      icon: 'plus',
      keys: 'N',
      isCommon: true,
      open: () => addTransaction(),
    },
    {
      id: 'do-import',
      changesBudget: true,
      label: t('Import a file'),
      icon: 'file-up',
      isCommon: true,
      open: goTo(paths.importTransactions()),
    },
    {
      id: 'do-hide-amounts',
      label: hiddenAmounts.areHidden ? t('Show amounts') : t('Hide amounts'),
      icon: 'eye',
      keys: 'H',
      isCommon: true,
      open: () => void hiddenAmounts.toggle(),
    },
    {
      id: 'do-undo',
      changesBudget: true,
      label: t('Undo'),
      icon: 'undo',
      keys: 'Ctrl Z',
      isCommon: true,
      open: () => void undo(),
    },
    {
      id: 'do-redo',
      changesBudget: true,
      label: t('Redo'),
      icon: 'undo',
      keys: 'Ctrl Shift Z',
      open: () => void redo(),
    },
    {
      id: 'do-shortcuts',
      label: t('Keyboard shortcuts'),
      icon: 'keyboard',
      keys: '?',
      isCommon: true,
      open: () => shortcuts.open(),
    },
    ...(hasBanks
      ? [
          {
            id: 'do-sync-banks',
            changesBudget: true,
            label: t('Sync the banks'),
            icon: 'sync',
            open: () => void syncBanks(),
          } as const,
        ]
      : []),
    {
      id: 'do-build-report',
      label: t('Build a report'),
      icon: 'chart-columns',
      open: goTo(paths.customReport()),
    },
    {
      id: 'do-add-account',
      changesBudget: true,
      label: t('Add account'),
      icon: 'bank-columns',
      open: () => addAccount.open(),
    },
    {
      id: 'do-add-schedule',
      changesBudget: true,
      label: t('Add schedule'),
      icon: 'calendar-clock',
      open: goTo(`${paths.schedules()}?dialog=schedule`),
    },
    {
      id: 'do-new-budget',
      label: t('New budget'),
      icon: 'plus',
      open: goTo(paths.newBudget()),
    },
    {
      id: 'do-switch-budget',
      label: t('Switch budget'),
      icon: 'folder',
      keys: 'Ctrl O',
      open: goTo(paths.files()),
    },
    {
      id: 'do-tour',
      // Its steps are about changing the budget.
      changesBudget: true,
      label: t('Take a tour'),
      icon: 'help',
      open: () => tour.open(),
    },
  ];
  const possible = isReadOnly
    ? entries.filter(({ changesBudget }) => !changesBudget)
    : entries;
  // A phone has no keys to press.
  return isPhone
    ? possible
        .filter(({ id }) => id !== 'do-shortcuts')
        .map(entry => ({ ...entry, keys: undefined }))
    : possible;
}
