import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { useMonthName } from '../../shared/useMonthName';

import { MonthOfMoney } from './MonthOfMoney';

import { type CalendarMeta, useCalendar } from '@/data';
import { Grid, Heading, Stack, Text, useIsPhone } from '@/design-system';

/** What came in and went out on each day. A card shows the last month. */
export function CalendarView({ meta, size }: ReportViewProps<CalendarMeta>) {
  const { t } = useTranslation();
  const monthName = useMonthName();
  const isPhone = useIsPhone();
  const query = useCalendar(meta);
  return (
    <ReportContent
      query={query}
      filters={meta}
      isEmpty={({ income, expenses }) => income === 0 && expenses === 0}
      emptyText={t('Days fill up here as money moves.')}
    >
      {({ months }) => {
        const last = months.at(-1);
        if (size === 'card') {
          return (
            last && (
              <>
                <Text as="p" size="small" tone="soft">
                  {monthName(last.month)}
                </Text>
                <MonthOfMoney
                  month={last}
                  filters={meta}
                  height={isPhone ? undefined : 'fill'}
                />
              </>
            )
          );
        }
        if (months.length === 1 && last) {
          return (
            <>
              <Heading level={2}>{monthName(last.month)}</Heading>
              <MonthOfMoney
                month={last}
                filters={meta}
                height={isPhone ? undefined : 'fill'}
                areAmountsShown
              />
            </>
          );
        }
        return (
          <Grid columns={2} gap={24}>
            {months.map(month => (
              <Stack key={month.month} gap={8} as="section">
                <Heading level={2}>{monthName(month.month)}</Heading>
                <MonthOfMoney month={month} filters={meta} />
              </Stack>
            ))}
          </Grid>
        );
      }}
    </ReportContent>
  );
}
