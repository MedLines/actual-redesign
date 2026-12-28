import { useTranslation } from 'react-i18next';

import { SettingsSection } from './SettingsSection';
import { useRepairText } from './useRepairText';

import {
  useBudgetActions,
  useDemoServer,
  usePending,
  useTransactionActions,
} from '@/data';
import { Button, SettingRow, toast } from '@/design-system';
import { useIsOnlyHere } from '@/features/sync';
import { useDialog } from '@/navigation';

/** For when something does not add up. */
export function ResetSection() {
  const { t } = useTranslation();
  const { resetBudgetCache } = useBudgetActions();
  const { repairTransactions } = useTransactionActions();
  const isOnlyHere = useIsOnlyHere();
  const isDemo = useDemoServer() !== null;
  const repairText = useRepairText();
  const resetSync = useDialog('reset-sync');
  const cache = usePending(resetBudgetCache);
  const repair = usePending(repairTransactions);

  return (
    <SettingsSection id="reset" title={t('Reset')}>
      <SettingRow
        label={t('Reset budget cache')}
        description={t(
          'Clears the cached values and calculates the whole budget again',
        )}
      >
        <Button
          size="small"
          isDisabled={cache.isPending}
          onPress={async () => {
            await cache.run();
            toast({ text: t('The budget is calculated again') });
          }}
        >
          {cache.isPending ? t('Calculating…') : t('Reset cache')}
        </Button>
      </SettingRow>
      <SettingRow
        label={t('Repair transactions')}
        description={t(
          'Finds and fixes splits and transfers that do not add up',
        )}
      >
        <Button
          size="small"
          isDisabled={repair.isPending}
          onPress={async () => {
            toast({ text: repairText(await repair.run()) });
          }}
        >
          {repair.isPending ? t('Repairing…') : t('Repair')}
        </Button>
      </SettingRow>
      {!isOnlyHere && !isDemo && (
        <SettingRow
          label={t('Reset sync')}
          description={t('Starts sync over for all your devices')}
        >
          <Button size="small" onPress={() => resetSync.open()}>
            {t('Reset sync')}
          </Button>
        </SettingRow>
      )}
    </SettingsSection>
  );
}
