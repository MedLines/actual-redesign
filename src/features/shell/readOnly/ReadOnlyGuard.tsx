import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useIsReadOnly } from '@/data';
import { toast } from '@/design-system';
import { useOpenDialog } from '@/navigation';

/** What only changes a budget, and has nothing to look at. */
const editingDialogs: ReadonlySet<string> = new Set([
  'account-group',
  'account-group-name',
  'add-account',
  'add-category',
  'add-category-group',
  'add-tag',
  'apply-rule',
  'assign-money',
  'bank-account',
  'bank-problem',
  'categorize',
  'close-account',
  'cover-overspending',
  'create-encryption-key',
  'delete-category',
  'delete-tag',
  'find-schedules',
  'import-dashboard',
  'link-bank',
  'merge-payees',
  'move-to-group',
  'new-dashboard',
  'note',
  'provider-keys',
  'reconcile',
  'remove-provider-keys',
  'rename-account',
  'rename-budget',
  'rename-card',
  'rename-category',
  'rename-dashboard',
  'reorder-categories',
  'reset-sync',
  'revert-to-server',
  'rule',
  'save-as-new',
  'save-filter',
  'schedule',
  'take-back-money',
  'transaction',
  'transfer',
  'transfer-money',
  'unlink-bank',
  'unlock-encryption',
  'upcoming-length',
]);

/** Closes what an address asks for when the open budget cannot be changed. */
export function ReadOnlyGuard() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { name, close } = useOpenDialog();
  const isRefused = isReadOnly && name !== null && editingDialogs.has(name);
  useEffect(() => {
    if (!isRefused) return;
    close();
    toast({ text: t('This budget is read only here') });
  }, [close, isRefused, t]);
  return null;
}
