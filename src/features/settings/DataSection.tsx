import { useTranslation } from 'react-i18next';

import { SettingsSection } from './SettingsSection';

import {
  useBackups,
  useCurrentBudget,
  useIsFromActual,
  useTransactions,
} from '@/data';
import { Button, SettingRow } from '@/design-system';
import { useExportBudget } from '@/features/shared';
import { paths, useDialog } from '@/navigation';

export function DataSection() {
  const { t } = useTranslation();
  const isFromActual = useIsFromActual();
  const exporting = useDialog('export-budget');
  const { isPending, exportBudget } = useExportBudget();
  const { data: budget } = useCurrentBudget();
  const { data: list } = useTransactions();
  const { data: backups = [] } = useBackups(budget?.id ?? '');
  const count = list?.transactions.length ?? 0;

  const exportText = () => {
    if (isFromActual) {
      return t('{{count}} transactions in one file, which Actual can open', {
        count,
        defaultValue_one:
          '{{count}} transaction in one file, which Actual can open',
      });
    }
    return t(
      '{{count}} transactions in one file. It opens here, but not in Actual.',
      {
        count,
        defaultValue_one:
          '{{count}} transaction in one file. It opens here, but not in Actual.',
      },
    );
  };
  return (
    <SettingsSection id="data" title={t('Your data')}>
      <SettingRow label={t('Whole budget')} description={exportText()}>
        <Button
          size="small"
          isDisabled={isPending}
          onPress={() => {
            // Actual takes it back in a few steps, which stand in the dialog.
            if (isFromActual) exporting.open();
            else void exportBudget();
          }}
        >
          {isPending ? t('Exporting…') : t('Export data')}
        </Button>
      </SettingRow>
      <SettingRow
        label={t('Open a budget from Actual')}
        description={t('As a copy, in this browser only')}
      >
        <Button
          size="small"
          href={`${paths.files()}?dialog=import-budget&item=actual`}
        >
          {t('Choose file')}
        </Button>
      </SettingRow>
      {!isFromActual && (
        <SettingRow
          label={t('Backups')}
          description={
            backups.length > 0
              ? t('{{count}} in this browser', { count: backups.length })
              : t('None yet')
          }
        >
          <Button
            size="small"
            href={`${paths.files()}?dialog=backups&item=${budget?.id}`}
          >
            {t('See backups')}
          </Button>
        </SettingRow>
      )}
    </SettingsSection>
  );
}
