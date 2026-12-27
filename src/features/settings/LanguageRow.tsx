import { useTranslation } from 'react-i18next';

import { useDevicePreferences, usePreferenceActions } from '@/data';
import { Select, SettingRow } from '@/design-system';

const DEVICE = 'device';

/** The language of the app. Not shown while there is only one to choose. */
export function LanguageRow() {
  const { t, i18n } = useTranslation();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const languages = Object.keys(i18n.services.resourceStore.data);
  if (languages.length < 2) return null;

  const nameOf = (language: string) =>
    new Intl.DisplayNames(language, { type: 'language' }).of(language) ??
    language;
  return (
    <SettingRow label={t('Language')}>
      <Select
        label={t('Language')}
        isLabelHidden
        look="quiet"
        value={preferences?.language ?? DEVICE}
        options={[
          { id: DEVICE, label: t('Same as the device') },
          ...languages.map(id => ({ id, label: nameOf(id) })),
        ]}
        onChange={id =>
          void setDevicePreferences({ language: id === DEVICE ? null : id })
        }
      />
    </SettingRow>
  );
}
