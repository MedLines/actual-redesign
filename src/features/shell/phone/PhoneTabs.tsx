import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import { phoneTabOf } from './phoneTabOf';

import { TabBar, type TabBarItem } from '@/design-system';
import { useAddTransaction } from '@/features/transactions';
import { paths } from '@/navigation';

/** The four places of a phone, and the button that adds a transaction. */
export function PhoneTabs() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const addTransaction = useAddTransaction();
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
      onAdd={() => addTransaction()}
    />
  );
}
