import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useDevicePreferences } from '@/data';

/** Follows the chosen language, or the one of the browser without a choice. */
export function LanguageOnPage() {
  const { i18n } = useTranslation();
  const { data: preferences } = useDevicePreferences();
  const chosen = preferences?.language;

  useEffect(() => {
    if (chosen === undefined) return;
    const available = Object.keys(i18n.services.resourceStore.data);
    const wanted = [chosen, ...navigator.languages]
      .map(language => language?.split('-')[0])
      .find(language => language && available.includes(language));
    void i18n.changeLanguage(wanted ?? 'en');
  }, [chosen, i18n]);
  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return null;
}
