import { useTranslation } from 'react-i18next';

const codes =
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB'.split(
    ' ',
  );

/** Where the banks of the services that need a country are. */
export function useCountries() {
  const { i18n } = useTranslation();
  const names = new Intl.DisplayNames(i18n.language, { type: 'region' });
  return codes
    .map(id => ({ id, label: names.of(id) ?? id }))
    .sort((a, b) => a.label.localeCompare(b.label, i18n.language));
}

/** The country of this device, when it is one of them. */
export function guessCountry(): string | null {
  const { region } = new Intl.Locale(navigator.language);
  return region !== undefined && codes.includes(region) ? region : null;
}
