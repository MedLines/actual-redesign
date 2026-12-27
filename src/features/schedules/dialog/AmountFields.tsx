import { useTranslation } from 'react-i18next';

import type { ScheduleFieldsProps } from './ScheduleFields';

import { AmountField, Grid, Inline, Segmented, Text } from '@/design-system';

export function AmountFields({
  form,
  problems,
  onChange,
}: ScheduleFieldsProps) {
  const { t } = useTranslation();
  const isRange = form.amountOp === 'isbetween';
  return (
    <Grid columns={2} phoneColumns={1}>
      <Inline>
        <Segmented
          label={t('Direction')}
          value={form.isDeposit ? 'deposit' : 'payment'}
          choices={[
            { id: 'payment', label: t('Payment') },
            { id: 'deposit', label: t('Deposit') },
          ]}
          onChange={direction =>
            onChange({ isDeposit: direction === 'deposit' })
          }
        />
      </Inline>
      <AmountField
        label={isRange ? t('From') : t('Amount')}
        isLabelHidden
        look="large"
        isFullWidth
        autoFocus={form.amount === null}
        value={form.amount}
        error={problems.amount}
        onChange={amount => onChange({ amount })}
      />
      {isRange && (
        <>
          <Text tone="mid" align="end">
            {t('up to')}
          </Text>
          <AmountField
            label={t('Up to')}
            isLabelHidden
            look="large"
            isFullWidth
            value={form.amountTo}
            error={problems.amountTo}
            onChange={amountTo => onChange({ amountTo })}
          />
        </>
      )}
    </Grid>
  );
}
