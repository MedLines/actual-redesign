import { useTranslation } from 'react-i18next';

import { reportKinds } from '../kinds/reportKinds';
import { useReportTitles } from '../kinds/useReportTitles';

import { customReportPath } from './customReportPath';
import type { DashboardCards } from './useDashboardCards';

import { useCustomReports } from '@/data';
import {
  Button,
  IconButton,
  Menu,
  MenuDivider,
  MenuItem,
  useIsPhone,
} from '@/design-system';
import { useDialog } from '@/navigation';

type AddCardMenuProps = { cards: DashboardCards; dashboardId: string };

/** Adds a card to a dashboard: a ready report, or one of your own. */
export function AddCardMenu({ cards, dashboardId }: AddCardMenuProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const { kindTitles, kindTerms } = useReportTitles();
  const { data: reports = [] } = useCustomReports();
  const savedReports = useDialog('saved-reports');
  return (
    <Menu
      label={t('Add a card')}
      align="end"
      trigger={
        isPhone ? (
          <IconButton icon="plus" label={t('Add a card')} hasTooltip={false} />
        ) : (
          <Button icon="plus">{t('Add card')}</Button>
        )
      }
    >
      {reportKinds.map(kind => (
        <MenuItem
          key={kind}
          detail={kindTerms[kind]}
          onPress={() => void cards.addReport(kind)}
        >
          {kindTitles[kind]}
        </MenuItem>
      ))}
      <MenuDivider />
      <MenuItem href={customReportPath(undefined, dashboardId)}>
        {t('Build a report')}
      </MenuItem>
      {reports.length > 0 && (
        <MenuItem onPress={() => savedReports.open()}>
          {t('Saved reports')}
        </MenuItem>
      )}
    </Menu>
  );
}
