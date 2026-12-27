import { useTranslation } from 'react-i18next';

import {
  type TransactionQuery,
  useDates,
  useImportExportActions,
  usePending,
} from '@/data';
import { toast } from '@/design-system';
import { saveTextFile } from '@/lib/saveTextFile';

/** Saves the transactions in the list as a CSV file. */
export function useExport() {
  const { t } = useTranslation();
  const { today } = useDates();
  const { exportTransactions } = useImportExportActions();
  return usePending(async (name: string, query: TransactionQuery) => {
    const text = await exportTransactions(query);
    saveTextFile(`${today} ${name}.csv`, text);
    toast({ text: t('{{name}} is exported', { name }) });
  });
}
