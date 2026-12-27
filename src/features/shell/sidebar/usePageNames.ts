import { useTranslation } from 'react-i18next';

import type { SidebarPageId } from './sidebarPages';

export function usePageNames(): Record<SidebarPageId | 'settings', string> {
  const { t } = useTranslation();
  return {
    budget: t('Budget'),
    reports: t('Reports'),
    schedules: t('Schedules'),
    payees: t('Payees'),
    rules: t('Rules'),
    tags: t('Tags'),
    'bank-sync': t('Bank sync'),
    settings: t('Settings'),
  };
}
