import { useTranslation } from 'react-i18next';

import { SettingsSection } from './SettingsSection';

import {
  useAppVersion,
  useCurrentBudget,
  useDevicePreferences,
  useIsFromActual,
  usePreferenceActions,
} from '@/data';
import { SettingRow, Switch, Text, TextLink } from '@/design-system';
import { actualLink, releasesLink } from '@/features/shell';

/** The version, and the names under which support finds this budget. */
export function AboutSection() {
  const { t } = useTranslation();
  const isFromActual = useIsFromActual();
  const { data: version } = useAppVersion();
  const { data: budget } = useCurrentBudget();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  if (!version || !budget) return null;

  const { current, latest } = version;
  const newest = () => {
    if (latest === null) return t('Could not look for a newer one');
    return latest === current
      ? t('This is the newest one')
      : t('{{version}} is out', { version: latest });
  };
  return (
    <SettingsSection id="about" title={t('About')}>
      <SettingRow
        label={t('An unofficial redesign of Actual')}
        description={
          isFromActual
            ? t(
                'You are in a copy of your budget. The one in Actual stays as it is.',
              )
            : t(
                'Saved only in this browser. Keep using Actual for your real money.',
              )
        }
      >
        <TextLink href={actualLink} isExternal size="small">
          {t('The real Actual')}
        </TextLink>
      </SettingRow>
      {!isFromActual && (
        <>
          <SettingRow
            label={t('Version {{version}}', { version: current })}
            description={newest()}
          >
            <TextLink href={releasesLink} isExternal size="small">
              {t('What is new')}
            </TextLink>
          </SettingRow>
          <SettingRow label={t('Tell me about new versions')}>
            <Switch
              label={t('Tell me about new versions')}
              isSelected={preferences?.notifyWhenUpdateIsAvailable ?? true}
              onChange={isOn =>
                void setDevicePreferences({ notifyWhenUpdateIsAvailable: isOn })
              }
            />
          </SettingRow>
        </>
      )}
      <SettingRow label={t('Budget ID')}>
        <Text size="small" tone="soft" wrap="truncate">
          {budget.id}
        </Text>
      </SettingRow>
      {budget.groupId && (
        <SettingRow label={t('Sync ID')}>
          <Text size="small" tone="soft" wrap="truncate">
            {budget.groupId}
          </Text>
        </SettingRow>
      )}
    </SettingsSection>
  );
}
