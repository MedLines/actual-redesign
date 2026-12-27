import { useMemo } from 'react';

import { useAddressSettings } from '../shared/useAddressSettings';

import { overviewOf } from './overviewOf';

import {
  defaultCustomReport,
  type FilterConditions,
  type NewCustomReport,
  type TimeFrame,
  useCategoryGroups,
  useCustomReport,
  useDates,
  useReportPeriod,
} from '@/data';
import { addMonths, monthEnd, monthOf, monthStart } from '@/lib/months';

type OverviewSettings = FilterConditions & { timeFrame: TimeFrame };

/** What the overview shows: its months and filters, and what they come to. */
export function useOverview() {
  const { today } = useDates();
  const start = useMemo((): OverviewSettings => {
    const end = monthOf(today);
    return {
      timeFrame: { start: addMonths(end, -5), end, mode: 'sliding-window' },
      conditions: [],
      conditionsOp: 'and',
    };
  }, [today]);
  const { settings, change } = useAddressSettings('settings', start);
  const { data: period } = useReportPeriod(settings.timeFrame);
  const { data: groups } = useCategoryGroups();

  const first = monthOf(period?.start ?? settings.timeFrame.start);
  const last = monthOf(period?.end ?? settings.timeFrame.end);
  const report = useMemo(
    (): NewCustomReport => ({
      ...defaultCustomReport,
      mode: 'time',
      balanceType: 'Net',
      isDateStatic: true,
      startDate: monthStart(first),
      endDate: monthEnd(last),
      conditions: settings.conditions,
      conditionsOp: settings.conditionsOp,
    }),
    [first, last, settings.conditions, settings.conditionsOp],
  );
  const query = useCustomReport(report);
  const earliestMonth = period?.earliestMonth ?? null;
  const overview = useMemo(
    () =>
      query.data && groups
        ? overviewOf(query.data, groups, earliestMonth)
        : undefined,
    [query.data, groups, earliestMonth],
  );
  return {
    settings,
    change,
    /** The months it covers, both included. */
    start: first,
    end: last,
    earliestMonth,
    query: { ...query, data: overview },
  };
}
