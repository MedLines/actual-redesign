import { useTranslation } from 'react-i18next';

import type { useBankFields } from './useBankFields';

import { bankFieldChoices } from '@/data';
import { Select, SettingRow } from '@/design-system';

type BankFieldRowsProps = {
  fields: ReturnType<typeof useBankFields>;
  isDisabled: boolean;
};

export function BankFieldRows({
  fields: { fields, labels, change },
  isDisabled,
}: BankFieldRowsProps) {
  const { t } = useTranslation();
  return (
    <>
      <SettingRow label={t('Payee')}>
        <Select
          look="quiet"
          label={t('Payee')}
          isLabelHidden
          isDisabled={isDisabled}
          value={fields.payee}
          options={bankFieldChoices.payee.map(id => ({
            id,
            label: labels[id],
          }))}
          onChange={payee => change({ payee })}
        />
      </SettingRow>
      <SettingRow label={t('Notes')}>
        <Select
          look="quiet"
          label={t('Notes')}
          isLabelHidden
          isDisabled={isDisabled}
          value={fields.notes}
          options={bankFieldChoices.notes.map(id => ({
            id,
            label: labels[id],
          }))}
          onChange={notes => change({ notes })}
        />
      </SettingRow>
      <SettingRow label={t('Date')}>
        <Select
          look="quiet"
          label={t('Date')}
          isLabelHidden
          isDisabled={isDisabled}
          value={fields.date}
          options={bankFieldChoices.date.map(id => ({ id, label: labels[id] }))}
          onChange={date => change({ date })}
        />
      </SettingRow>
    </>
  );
}
