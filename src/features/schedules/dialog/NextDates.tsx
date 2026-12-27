import { useTranslation } from 'react-i18next';

import { useNearDayText } from '../shared/useNearDayText';

import { type RecurConfig, useDates, useScheduleDates } from '@/data';
import { Field, Grid, Stack, Text } from '@/design-system';

/** The dates a recurrence leads to, so that a mistake shows before it is saved. */
export function NextDates({
  recurrence,
}: {
  recurrence: string | RecurConfig;
}) {
  const { t } = useTranslation();
  const { format } = useDates();
  const dayText = useNearDayText();
  const { data: dates } = useScheduleDates(recurrence, 4);
  if (!dates) return null;
  return (
    <Field label={t('Next dates')}>
      {dates.length === 0 ? (
        <Text tone="mid">{t('None are left.')}</Text>
      ) : (
        <Grid columns={4} phoneColumns={4}>
          {dates.map(date => (
            <Stack key={date} gap={0}>
              <Text weight="medium">{dayText(date)}</Text>
              <Text size="small" tone="soft">
                {format(date, 'EEEE')}
              </Text>
            </Stack>
          ))}
        </Grid>
      )}
    </Field>
  );
}
