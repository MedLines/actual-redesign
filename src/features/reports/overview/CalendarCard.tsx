import { useTranslation } from 'react-i18next';

import { MonthOfMoney } from '../kinds/calendar/MonthOfMoney';
import { ReportContent } from '../shared/ReportContent';
import { isTransfer } from '../shared/transactionsBehind';
import { useMonthName } from '../shared/useMonthName';

import {
  type FilterConditions,
  type RuleCondition,
  useCalendar,
  useDates,
} from '@/data';
import {
  Card,
  CardHeader,
  IconButton,
  Switched,
  useIsPhone,
} from '@/design-system';
import { addMonths, isMonth, monthOf, monthsBetween } from '@/lib/months';
import { useAddressState } from '@/navigation';

type CalendarCardProps = {
  filters: FilterConditions;
  earliestMonth: string | null;
};

/** What the rest of the overview counts too. */
const inTheBudget: RuleCondition[] = [
  { field: 'account', op: 'onBudget', value: null },
  isTransfer(false),
];

/** The days of one month with what came in and what went out, without transfers. */
export function CalendarCard({ filters, earliestMonth }: CalendarCardProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const isPhone = useIsPhone();
  const monthName = useMonthName();
  const [address, setAddress] = useAddressState('month');
  const thisMonth = monthOf(today);
  const first = earliestMonth ?? thisMonth;
  const month =
    address && isMonth(address) && address >= first && address <= thisMonth
      ? address
      : thisMonth;
  const matchesAny =
    filters.conditionsOp === 'or' && filters.conditions.length > 1;
  const shown: FilterConditions = matchesAny
    ? filters
    : {
        conditions: [...filters.conditions, ...inTheBudget],
        conditionsOp: 'and',
      };
  const query = useCalendar({
    ...shown,
    timeFrame: { start: month, end: month, mode: 'static' },
  });
  return (
    <Card isStretched={!isPhone}>
      <CardHeader
        look="plain"
        title={monthName(month)}
        actions={
          <>
            <IconButton
              icon="chevron-left"
              look="quiet"
              size="row"
              label={t('Previous month')}
              isDisabled={month <= first}
              onPress={() => setAddress(addMonths(month, -1))}
            />
            <IconButton
              icon="chevron-right"
              look="quiet"
              size="row"
              label={t('Next month')}
              isDisabled={month >= thisMonth}
              onPress={() => setAddress(addMonths(month, 1))}
            />
          </>
        }
      />
      <ReportContent
        query={query}
        emptyText={t('Days fill up here as money moves.')}
      >
        {({ months }) =>
          months.map(shownMonth => (
            <Switched
              key="month"
              id={shownMonth.month}
              order={monthsBetween(first, shownMonth.month)}
            >
              <MonthOfMoney
                month={shownMonth}
                filters={shown}
                height={isPhone ? undefined : 'fill'}
              />
            </Switched>
          ))
        }
      </ReportContent>
    </Card>
  );
}
