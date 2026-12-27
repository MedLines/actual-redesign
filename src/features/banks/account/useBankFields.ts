import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  type BankFieldMapping,
  readBankFieldMapping,
  usePreferenceActions,
  usePreferences,
} from '@/data';

type BankFields = BankFieldMapping['payment'];

/** Which words and which day of the bank fill a transaction, while it is changed. */
export function useBankFields(accountId: string) {
  const { t } = useTranslation();
  const { data: preferences = {} } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const preference = `custom-sync-mappings-${accountId}` as const;
  const saved = readBankFieldMapping(preferences[preference]).payment;
  const [changes, setChanges] = useState<Partial<BankFields>>({});
  const fields = { ...saved, ...changes };
  const labels = {
    payeeName: t('Name'),
    remittanceInformationUnstructured: t('Bank’s own text'),
    notes: t('Description'),
    date: t('Bank’s date'),
    bookingDate: t('Booking day'),
    valueDate: t('Payment day'),
  };
  return {
    fields,
    labels,
    change: (next: Partial<BankFields>) => setChanges({ ...changes, ...next }),
    save: async () => {
      if (Object.keys(changes).length === 0) return;
      const mapping: BankFieldMapping = { payment: fields, deposit: fields };
      await setPreference(preference, JSON.stringify(mapping));
    },
  };
}
