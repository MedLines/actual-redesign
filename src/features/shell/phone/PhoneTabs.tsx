import { useTranslation } from 'react-i18next';

import { phoneTabOf } from './phoneTabOf';

import { useIsReadOnly } from '@/data';
import { TabBar, type TabBarItem } from '@/design-system';
import { useAddTransaction } from '@/features/transactions';
import { paths, useShownPath } from '@/navigation';

/** The four places of a phone, and the button that adds a transaction. */
export function PhoneTabs() {
  const { t } = useTranslation();
  const pathname = useShownPath();
  const addTransaction = useAddTransaction();
  const isReadOnly = useIsReadOnly();
  const tabs: TabBarItem[] = [
    { id: 'budget', label: t('Budget'), icon: 'wallet', href: paths.budget() },
    {
      id: 'accounts',
      label: t('Accounts'),
      icon: 'bank',
      href: paths.accounts(),
    },
    {
      id: 'reports',
      label: t('Reports'),
      icon: 'chart-columns',
      href: paths.reports(),
    },
    { id: 'more', label: t('More'), icon: 'more', href: paths.more() },
  ];
  return (
    <TabBar
      items={tabs}
      currentId={phoneTabOf(pathname)}
      onAdd={isReadOnly ? undefined : () => addTransaction()}
    />
  );
}
