import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';

import { transactionsBehind } from '../../shared/transactionsBehind';
import { useMonthName } from '../../shared/useMonthName';
import { useOpenPath } from '../../shared/useOpenPath';

import { type CalendarMonth, type FilterConditions, useDates } from '@/data';
import { ChartLegend, MonthCalendar } from '@/design-system';

type MonthOfMoneyProps = {
  month: CalendarMonth;
  filters: Partial<FilterConditions>;
  height?: ComponentProps<typeof MonthCalendar>['height'];
  areAmountsShown?: boolean;
};

/** The days of a month with what came in and went out, and what they add up to. */
export function MonthOfMoney({
  month,
  filters,
  height,
  areAmountsShown,
}: MonthOfMoneyProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const monthName = useMonthName();
  const openPath = useOpenPath();
  return (
    <>
      <MonthCalendar
        label={t('Money in and out in {{month}}', {
          month: monthName(month.month),
        })}
        month={month.month}
        height={height}
        areAmountsShown={areAmountsShown}
        today={today}
        days={month.days
          .filter(
            ({ isInMonth, income, expenses }) =>
              isInMonth && (income !== 0 || expenses !== 0),
          )
          .map(({ day, income, expenses }) => ({
            day,
            income,
            expenses: -expenses,
          }))}
        onSelect={day =>
          openPath(transactionsBehind({ filters, scope: 'all', start: day }))
        }
      />
      <ChartLegend
        items={[
          { id: 'in', label: t('In'), hue: 'leaf', value: month.income },
          { id: 'out', label: t('Out'), hue: 'amber', value: -month.expenses },
        ]}
      />
    </>
  );
}
