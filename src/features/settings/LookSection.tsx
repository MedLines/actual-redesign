import { useTranslation } from 'react-i18next';

import { LanguageRow } from './LanguageRow';
import { SettingsSection } from './SettingsSection';

import { useDevicePreferences, usePreferenceActions } from '@/data';
import { type ThemeChoice, ThemePicker } from '@/design-system';

const themes: readonly ThemeChoice[] = ['auto', 'light', 'dark', 'midnight'];

export function LookSection() {
  const { t } = useTranslation();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  return (
    <SettingsSection id="look" title={t('Look')}>
      <ThemePicker
        value={themes.find(name => name === preferences?.theme) ?? 'auto'}
        onChange={name => void setDevicePreferences({ theme: name })}
      />
      <LanguageRow />
    </SettingsSection>
  );
}
