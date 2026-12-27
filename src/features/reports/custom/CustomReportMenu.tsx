import { useTranslation } from 'react-i18next';

import { customReportPath } from '../dashboard/customReportPath';

import { useReportParts } from './useReportParts';
import type { ReportSaving } from './useReportSaving';

import { type NewCustomReport, useIsReadOnly } from '@/data';
import {
  IconButton,
  Menu,
  MenuDivider,
  MenuItem,
  MenuSection,
} from '@/design-system';
import { useDialog } from '@/navigation';

type CustomReportMenuProps = {
  isSaved: boolean;
  dashboardId?: string;
  saving: ReportSaving;
};

type Option = keyof Pick<
  NewCustomReport,
  'showEmpty' | 'includeCurrentInterval' | 'trimIntervals' | 'showTrendLines'
>;

/** The reports someone saved, and what is set less often. */
export function CustomReportMenu({
  isSaved,
  dashboardId,
  saving,
}: CustomReportMenuProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const canSave = isSaved && !isReadOnly;
  const savedReports = useDialog('saved-reports');
  const saveAsNew = useDialog('save-as-new');
  const { report, change } = saving;
  const { offered } = useReportParts(report);
  const options: { id: Option; label: string; isOffered: boolean }[] = [
    { id: 'showEmpty', label: t('Show empty rows'), isOffered: true },
    {
      id: 'includeCurrentInterval',
      label: t('Include the current period'),
      isOffered: !report.isDateStatic && report.dateRange !== '6 months',
    },
    {
      id: 'trimIntervals',
      label: t('Leave out empty ends'),
      isOffered: report.mode === 'time',
    },
    {
      id: 'showTrendLines',
      label: t('Trend lines'),
      isOffered: report.mode === 'time' && report.graphType === 'LineGraph',
    },
  ];
  return (
    <Menu
      label={t('Report options')}
      align="end"
      trigger={
        <IconButton icon="more" look="quiet" label={t('Report options')} />
      }
    >
      <MenuItem onPress={() => savedReports.open()}>
        {t('Saved reports')}
      </MenuItem>
      {canSave && (
        <>
          <MenuItem href={customReportPath(undefined, dashboardId)}>
            {t('New report')}
          </MenuItem>
          <MenuItem onPress={() => saveAsNew.open()}>
            {t('Save as new')}
          </MenuItem>
        </>
      )}
      <MenuSection label={t('Options')}>
        {options
          .filter(({ isOffered }) => isOffered)
          .map(({ id, label }) => (
            <MenuItem
              key={id}
              isSelected={report[id]}
              onPress={() => change({ [id]: !report[id] })}
            >
              {label}
            </MenuItem>
          ))}
      </MenuSection>
      <MenuSection label={t('Show')}>
        {offered.map(({ id, label, isOn, toggle }) => (
          <MenuItem key={id} isSelected={isOn} onPress={toggle}>
            {label}
          </MenuItem>
        ))}
      </MenuSection>
      {canSave && (
        <>
          <MenuDivider />
          <MenuItem onPress={() => void saving.remove()}>
            {t('Delete report')}
          </MenuItem>
        </>
      )}
    </Menu>
  );
}
