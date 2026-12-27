import { useTranslation } from 'react-i18next';

import { saveFile } from './saveFile';
import { SettingsSection } from './SettingsSection';

import {
  useBackups,
  useCurrentBudget,
  useDates,
  useEncryptionStatus,
  useFileActions,
  useIsReadOnly,
  usePending,
  useTransactions,
} from '@/data';
import { Button, SettingRow, toast } from '@/design-system';
import { paths } from '@/navigation';

export function DataSection() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { today } = useDates();
  const { data: budget } = useCurrentBudget();
  const { data: list } = useTransactions();
  const { data: encryption } = useEncryptionStatus();
  const { data: backups = [] } = useBackups(budget?.id ?? '');
  const { exportBudget } = useFileActions();
  const fileExport = usePending(exportBudget);
  const count = list?.transactions.length ?? 0;

  const save = async () => {
    try {
      const bytes = await fileExport.run();
      saveFile(`${today}-${budget?.name ?? t('Budget')}.zip`, bytes);
      toast({ text: t('The budget is with your downloads') });
    } catch {
      toast({
        kind: 'problem',
        text: t('The export did not work. Try again.'),
      });
    }
  };
  return (
    <SettingsSection id="data" title={t('Your data')}>
      <SettingRow
        label={t('Whole budget')}
        description={
          encryption?.state === 'unlocked'
            ? t('{{count}} transactions in one file, without encryption', {
                count,
                defaultValue_one:
                  '{{count}} transaction in one file, without encryption',
              })
            : t('{{count}} transactions in one file', {
                count,
                defaultValue_one: '{{count}} transaction in one file',
              })
        }
      >
        <Button
          size="small"
          isDisabled={fileExport.isPending}
          onPress={() => void save()}
        >
          {fileExport.isPending ? t('Exporting…') : t('Export data')}
        </Button>
      </SettingRow>
      <SettingRow
        label={t('Open a budget from Actual')}
        description={t('A copy to look at, in this browser only')}
      >
        <Button
          size="small"
          href={`${paths.files()}?dialog=import-budget&item=actual`}
        >
          {t('Choose file')}
        </Button>
      </SettingRow>
      {!isReadOnly && (
        <SettingRow
          label={t('Backups')}
          description={
            backups.length > 0
              ? t('{{count}} on this device', { count: backups.length })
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
