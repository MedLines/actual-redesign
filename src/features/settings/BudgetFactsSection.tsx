import { useTranslation } from 'react-i18next';

import { SettingsSection } from './SettingsSection';
import { UpcomingRow } from './UpcomingRow';

import { useCurrentBudget, usePreferences } from '@/data';
import { SettingRow, Text } from '@/design-system';

/** For a budget from Actual, which keeps its name and its type. */
export function BudgetFactsSection() {
  const { t } = useTranslation();
  const { data: budget } = useCurrentBudget();
  const { data: preferences = {} } = usePreferences();
  return (
    <SettingsSection id="budget" title={t('Budget')}>
      <SettingRow label={t('Name')}>
        <Text tone="mid" wrap="truncate">
          {budget?.name}
        </Text>
      </SettingRow>
      <SettingRow label={t('Type')}>
        <Text tone="mid">
          {preferences.budgetType === 'tracking'
            ? t('Tracking')
            : t('Envelope')}
        </Text>
      </SettingRow>
      <UpcomingRow />
    </SettingsSection>
  );
}
