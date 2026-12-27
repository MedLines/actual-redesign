import { useTranslation } from 'react-i18next';

import {
  type DevicePreferences,
  type NewCustomReport,
  useDevicePreferences,
  usePreferenceActions,
} from '@/data';

type PartOfPage = keyof Pick<
  DevicePreferences,
  'reportsViewSummary' | 'reportsViewLegend' | 'reportsViewLabel'
>;

/** What stands on the page of a custom report beside its chart. It is the same for every report. */
export function useReportParts(report: NewCustomReport) {
  const { t } = useTranslation();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const { graphType, groupBy, mode } = report;
  const isOverTime = mode === 'time' && groupBy !== 'Interval';
  const isShares = mode === 'total' && graphType === 'DonutGraph';
  const isRows = graphType === 'BarGraph' || graphType === 'TableGraph';
  const parts: { id: PartOfPage; label: string; isOffered: boolean }[] = [
    { id: 'reportsViewSummary', label: t('Summary'), isOffered: true },
    {
      id: 'reportsViewLegend',
      label: t('Legend'),
      isOffered: (isOverTime && !isRows) || isShares,
    },
    // Rows say their amounts already.
    {
      id: 'reportsViewLabel',
      label: t('Amounts in the chart'),
      isOffered:
        !isRows || (groupBy === 'Interval' && graphType === 'BarGraph'),
    },
  ];
  return {
    isSummaryShown: preferences?.reportsViewSummary ?? true,
    isLegendShown: preferences?.reportsViewLegend ?? true,
    areValuesShown: preferences?.reportsViewLabel ?? false,
    offered: parts
      .filter(({ isOffered }) => isOffered)
      .map(({ id, label }) => {
        const isOn = preferences?.[id] ?? id !== 'reportsViewLabel';
        return {
          id,
          label,
          isOn,
          toggle: () => void setDevicePreferences({ [id]: !isOn }),
        };
      }),
  };
}
