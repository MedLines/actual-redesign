import { useTranslation } from 'react-i18next';

import { BudgetNameRow } from './BudgetNameRow';
import { ChoiceRow } from './ChoiceRow';
import { EncryptionRow } from './EncryptionRow';
import { SettingsSection } from './SettingsSection';
import { SyncRow } from './SyncRow';
import { UpcomingRow } from './UpcomingRow';

import { usePreferenceActions, usePreferences } from '@/data';
import { useUndoToast } from '@/features/shared';

export function BudgetSection() {
  const { t } = useTranslation();
  const { data: preferences = {} } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const undoToast = useUndoToast();
  const type = preferences.budgetType ?? 'envelope';
  return (
    <SettingsSection id="budget" title={t('Budget')}>
      <BudgetNameRow />
      <ChoiceRow
        label={t('Type')}
        description={
          type === 'envelope'
            ? t('Budget only the money you have')
            : t('Compare what you planned with what happened')
        }
        value={type}
        options={[
          { id: 'envelope', label: t('Envelope') },
          { id: 'tracking', label: t('Tracking') },
        ]}
        onChange={async id => {
          await setPreference('budgetType', id);
          undoToast(
            id === 'envelope'
              ? t('This is an envelope budget now')
              : t('This is a tracking budget now'),
          );
        }}
      />
      <UpcomingRow />
      <EncryptionRow />
      <SyncRow />
    </SettingsSection>
  );
}
