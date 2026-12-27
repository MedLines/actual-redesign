import { useTranslation } from 'react-i18next';

import { type ReportTableData, toCsv } from './reportTable';

import { useMoney } from '@/data';
import { Button, toast } from '@/design-system';
import { saveTextFile } from '@/lib/saveTextFile';

type ExportButtonProps = { title: string; table: ReportTableData };

/** Saves the figures of a report as a file for a spreadsheet. */
export function ExportButton({ title, table }: ExportButtonProps) {
  const { t } = useTranslation();
  const { settings } = useMoney();
  return (
    <Button
      isDisabled={table.rows.length === 0}
      onPress={() => {
        saveTextFile(
          `${title}.csv`,
          toCsv(table, settings.currency),
          'text/csv',
        );
        toast({ text: t('{{name}} is exported', { name: title }) });
      }}
    >
      {t('Export')}
    </Button>
  );
}
