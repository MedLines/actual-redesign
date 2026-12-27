import { useTranslation } from 'react-i18next';

import { SwitchLine } from '../shared/SwitchLine';
import { ScheduleLengthField } from '../upcoming/ScheduleLengthField';

import { AmountFields } from './AmountFields';
import { DateFields } from './DateFields';
import type { ScheduleForm } from './scheduleForm';
import type { ScheduleProblems } from './useScheduleProblems';

import { type ScheduleAmountOp, usePayees } from '@/data';
import { Grid, Select, Stack, TextField } from '@/design-system';
import {
  AccountPicker,
  CategoryPicker,
  PayeePicker,
} from '@/features/transactions';

export type ScheduleFieldsProps = {
  form: ScheduleForm;
  problems: ScheduleProblems;
  onChange: (changes: Partial<ScheduleForm>) => void;
};

export function ScheduleFields({
  form,
  problems,
  onChange,
}: ScheduleFieldsProps) {
  const { t } = useTranslation();
  const { data: payees = [] } = usePayees();
  const isTransfer = payees.some(
    ({ id, transfer_acct }) => id === form.payee && transfer_acct !== null,
  );
  const amountKinds: { id: ScheduleAmountOp; label: string }[] = [
    { id: 'is', label: t('Exact') },
    { id: 'isapprox', label: t('About this much') },
    { id: 'isbetween', label: t('Between') },
  ];
  return (
    <Stack gap={12}>
      <AmountFields form={form} problems={problems} onChange={onChange} />
      <Grid columns={2} phoneColumns={2}>
        <PayeePicker
          label={t('Payee')}
          allowsCreate
          value={form.payee}
          error={problems.payee}
          onChange={payee => onChange({ payee })}
        />
        <Select
          label={t('The amount is')}
          value={form.amountOp}
          options={amountKinds}
          onChange={amountOp => onChange({ amountOp })}
        />
      </Grid>
      <DateFields form={form} problems={problems} onChange={onChange} />
      <Grid columns={2} phoneColumns={2}>
        <AccountPicker
          label={t('Account')}
          value={form.account}
          onChange={account => onChange({ account })}
        />
        <CategoryPicker
          label={t('Category')}
          placeholder={isTransfer ? t('Transfer') : t('No category')}
          isDisabled={isTransfer}
          value={isTransfer ? null : form.category}
          onChange={category => onChange({ category })}
        />
      </Grid>
      <TextField
        label={t('Name, if you want one')}
        value={form.name}
        error={problems.name}
        onChange={name => onChange({ name })}
      />
      <ScheduleLengthField
        value={form.upcomingLength}
        onChange={upcomingLength => onChange({ upcomingLength })}
      />
      <SwitchLine
        label={t('Add it to the account by itself on the day')}
        isSelected={form.posts}
        onChange={posts => onChange({ posts })}
      />
    </Stack>
  );
}
