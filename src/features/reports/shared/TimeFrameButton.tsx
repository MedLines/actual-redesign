import { PeriodButton } from './PeriodButton';
import {
  choiceOf,
  type PeriodChoiceId,
  usePeriodNames,
} from './usePeriodNames';

import { type TimeFrame, useDates, useReportPeriod } from '@/data';
import { addMonths, isMonth, monthOf } from '@/lib/months';

type TimeFrameButtonProps = {
  value: TimeFrame | undefined;
  surface: 'card' | 'page';
  onChange: (timeFrame: TimeFrame) => void;
};

/** Chooses the months a report covers. */
export function TimeFrameButton({
  value,
  surface,
  onChange,
}: TimeFrameButtonProps) {
  const { today } = useDates();
  const { choices, describe } = usePeriodNames();
  const { data: period } = useReportPeriod(value);
  const thisMonth = monthOf(today);
  const { start, end } = period ?? { start: thisMonth, end: thisMonth };
  const earliestMonth = period?.earliestMonth ?? thisMonth;
  const latestMonth = period?.latestMonth ?? thisMonth;
  const asMonth = (date: string) => (isMonth(date) ? date : monthOf(date));

  const choose = (id: PeriodChoiceId) => {
    if (id === '1' || id === '3' || id === '6' || id === '12') {
      onChange({
        start: addMonths(thisMonth, 1 - Number(id)),
        end: thisMonth,
        mode: 'sliding-window',
      });
    } else {
      onChange({ start: earliestMonth, end: thisMonth, mode: id });
    }
  };

  return (
    <PeriodButton
      name={describe(value)}
      surface={surface}
      choices={choices}
      choice={choiceOf(value)}
      unit="month"
      range={{
        start: asMonth(start),
        end: asMonth(end),
        isLive: value?.mode !== 'static',
      }}
      min={earliestMonth}
      max={latestMonth}
      onChoose={choose}
      onRangeChange={range =>
        onChange({
          start: range.start,
          end: range.end,
          mode: range.isLive ? 'sliding-window' : 'static',
        })
      }
    />
  );
}
