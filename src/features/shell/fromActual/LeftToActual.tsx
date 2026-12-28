import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useIsFromActual } from '@/data';
import { toast } from '@/design-system';
import { useOpenDialog } from '@/navigation';

/** What needs a server or a bank, or the name that Actual keeps. */
const leftToActual: ReadonlySet<string> = new Set([
  'bank-account',
  'bank-problem',
  'create-encryption-key',
  'link-bank',
  'provider-keys',
  'remove-provider-keys',
  'rename-budget',
  'reset-sync',
  'revert-to-server',
  'unlink-bank',
  'unlock-encryption',
]);

/** Closes what an address asks for when only Actual itself can do it. */
export function LeftToActual() {
  const { t } = useTranslation();
  const isFromActual = useIsFromActual();
  const { name, close } = useOpenDialog();
  const isRefused = isFromActual && name !== null && leftToActual.has(name);
  useEffect(() => {
    if (!isRefused) return;
    close();
    toast({ text: t('You can only do that in Actual') });
  }, [close, isRefused, t]);
  return null;
}
