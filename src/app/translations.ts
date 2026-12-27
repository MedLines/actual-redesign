import { initReactI18next } from 'react-i18next';

import i18next from 'i18next';

/** English sentences are their own keys, as in Actual. */
export const translations = i18next.createInstance();

void translations.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  resources: { en: {} },
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});
