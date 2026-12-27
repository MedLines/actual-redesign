import { useTranslation } from 'react-i18next';

import { type NewLinkedAccount, useDates } from '@/data';
import { AmountField, DateField, Inline } from '@/design-system';

type NewAccountFieldsProps = {
  value: Omit<NewLinkedAccount, 'offbudget'>;
  onChange: (value: Omit<NewLinkedAccount, 'offbudget'>) => void;
};

/** From when a new account takes transactions, and with what it starts. */
export function NewAccountFields({ value, onChange }: NewAccountFieldsProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  return (
    <Inline gap={12} layout="equal" align="start">
      <DateField
        label={t('Starts on')}
        value={value.startingDate ?? null}
        max={today}
        onChange={startingDate => onChange({ ...value, startingDate })}
      />
      <AmountField
        label={t('Starting balance')}
        value={value.startingBalance ?? null}
        onChange={startingBalance =>
          onChange({
            ...value,
            startingBalance: startingBalance ?? undefined,
          })
        }
      />
    </Inline>
  );
}
