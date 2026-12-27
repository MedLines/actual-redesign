import { useTranslation } from 'react-i18next';

import type { AccountTransactions } from '../page/useAccountTransactions';

import { Button, EmptyState, SkeletonRows } from '@/design-system';

type RegisterEmptyProps = {
  found: AccountTransactions;
  isNarrowed: boolean;
  onClear: () => void;
};

/** Why the list shows nothing. */
export function RegisterEmpty({
  found,
  isNarrowed,
  onClear,
}: RegisterEmptyProps) {
  const { t } = useTranslation();
  if (found.isLoading)
    return <SkeletonRows label={t('Transactions')} count={8} />;
  if (found.error) {
    return (
      <EmptyState
        action={
          <Button onPress={() => void found.refetch()}>{t('Try again')}</Button>
        }
      >
        {t('The transactions could not be read.')}
      </EmptyState>
    );
  }
  if (isNarrowed) {
    return (
      <EmptyState
        action={
          <Button onPress={onClear}>{t('Clear search and filters')}</Button>
        }
      >
        {t('No transactions match.')}
      </EmptyState>
    );
  }
  return (
    <EmptyState>
      {found.query.scope === 'uncategorized'
        ? t('Everything has a category.')
        : t('No transactions yet.')}
    </EmptyState>
  );
}
