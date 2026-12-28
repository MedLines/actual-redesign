import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { pageLinks, sidebarPageIds } from '../sidebar/sidebarPages';
import { usePageNames } from '../sidebar/usePageNames';
import { onlyWithBanks } from '../sidebar/useSidebarPages';

import type { SearchEntry } from './searchTypes';

import {
  useCustomReports,
  useDashboardPages,
  useHasBanks,
  useIsReadOnly,
} from '@/data';
import { paths } from '@/navigation';

/** Every page, dashboard and saved report. */
export function usePlaceEntries() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const names = usePageNames();
  const isReadOnly = useIsReadOnly();
  const hasBanks = useHasBanks();
  const { data: dashboards = [] } = useDashboardPages();
  const { data: reports = [] } = useCustomReports();
  const place = (
    href: string,
    label: string,
    icon: SearchEntry['icon'],
  ): SearchEntry => ({
    id: `place-${href}`,
    label,
    icon,
    open: () => void navigate(href),
  });

  const pages = [...sidebarPageIds, 'settings' as const]
    .filter(id => hasBanks || !onlyWithBanks.has(id))
    .map(id => place(pageLinks[id].href, names[id], pageLinks[id].icon));
  const lists = [
    place(paths.allTransactions(), t('All accounts'), 'bank-columns'),
    place(paths.account('onbudget'), t('On budget'), 'bank-columns'),
    place(paths.account('offbudget'), t('Off budget'), 'bank-columns'),
    place(paths.account('uncategorized'), t('Uncategorized'), 'bank-columns'),
    ...(isReadOnly
      ? []
      : [place(paths.importTransactions(), t('Import'), 'file-up')]),
  ];
  const saved = [
    ...dashboards.map(({ id, name }) =>
      place(paths.reports(id), name, 'chart-columns'),
    ),
    ...reports.map(({ id, name }) =>
      place(paths.customReport(id), name, 'chart-columns'),
    ),
  ];
  return { pages, lists, saved };
}
