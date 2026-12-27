import { useTranslation } from 'react-i18next';

import { useNearDayText } from '../shared/useNearDayText';

import { type RecurConfig, useDates, useScheduleDates } from '@/data';
import { Field, Grid, Stack, Text } from '@/design-system';

type NextDatesProps = {
  recurrence: string | RecurConfig;
  /** The next date, when some before it were skipped. */
  from: string | null;
};

/** The dates a recurrence leads to, so that a mistake shows before it is saved. */
export function NextDates({ recurrence, from }: NextDatesProps) {
  const { t } = useTranslation();
  const { format, today } = useDates();
  const dayText = useNearDayText();
  const { data: dates } = useScheduleDates(
    recurrence,
    4,
    from !== null && from > today ? from : today,
  );
  return (
    <Field label={t('Next dates')}>
      {dates?.length === 0 ? (
        <Text tone="mid">{t('None are left.')}</Text>
      ) : (
        <Grid columns={4} phoneColumns={4}>
          {(dates ?? [null]).map(date => (
            // Their place is there from the start, so the dialog keeps its size.
            <Stack key={date} gap={0}>
              <Text weight="medium">{date ? dayText(date) : '\u00a0'}</Text>
              <Text size="small" tone="soft">
                {date ? format(date, 'EEEE') : '\u00a0'}
              </Text>
            </Stack>
          ))}
        </Grid>
      )}
    </Field>
  );
}
