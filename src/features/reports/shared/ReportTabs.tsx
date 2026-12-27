import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { useDashboardPages } from '@/data';
import { Segmented, Select } from '@/design-system';
import { paths } from '@/navigation';

const OVERVIEW = 'overview';
/** More than this do not fit beside the title. */
const MOST_TABS = 4;

type ReportTabsProps = {
  /** Without one it is the overview. */
  dashboardId?: string;
};

/** Goes from the overview to a dashboard and back. */
export function ReportTabs({ dashboardId = OVERVIEW }: ReportTabsProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: pages = [] } = useDashboardPages();
  const tabs = [
    { id: OVERVIEW, label: t('Overview') },
    ...pages.map(({ id, name }) => ({ id, label: name })),
  ];
  const open = (id: string) =>
    void navigate(paths.reports(id === OVERVIEW ? undefined : id));
  return tabs.length > MOST_TABS ? (
    <Select
      label={t('Dashboard')}
      isLabelHidden
      look="quiet"
      value={dashboardId}
      options={tabs}
      onChange={open}
    />
  ) : (
    <Segmented
      label={t('Dashboard')}
      surface="page"
      value={dashboardId}
      choices={tabs}
      onChange={open}
    />
  );
}
