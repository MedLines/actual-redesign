import { PeriodButton } from '../shared/PeriodButton';

import { useReportWords } from './useReportWords';

import { type NewCustomReport, useCustomReport, useDates } from '@/data';
import { monthEnd, monthOf, monthStart } from '@/lib/months';

type ReportPeriodButtonProps = {
  report: NewCustomReport;
  surface: 'card' | 'page';
  onChange: (changes: Partial<NewCustomReport>) => void;
};

/** Chooses the days a report of your own covers. */
export function ReportPeriodButton({
  report,
  surface,
  onChange,
}: ReportPeriodButtonProps) {
  const { today } = useDates();
  const { ranges, periodOf } = useReportWords();
  const { data: result } = useCustomReport(report);
  const start = result?.start ?? today;
  const end = result?.end ?? today;
  const isByDay = report.interval === 'Daily' || report.interval === 'Weekly';
  return (
    <PeriodButton
      name={periodOf(report)}
      surface={surface}
      choices={ranges}
      choice={report.isDateStatic ? null : report.dateRange}
      unit={isByDay ? 'day' : 'month'}
      hasLive={false}
      range={
        isByDay
          ? { start, end, isLive: false }
          : { start: monthOf(start), end: monthOf(end), isLive: false }
      }
      onChoose={dateRange => onChange({ dateRange, isDateStatic: false })}
      onRangeChange={range =>
        onChange({
          isDateStatic: true,
          startDate: isByDay ? range.start : monthStart(range.start),
          endDate: isByDay ? range.end : monthEnd(range.end),
        })
      }
    />
  );
}
