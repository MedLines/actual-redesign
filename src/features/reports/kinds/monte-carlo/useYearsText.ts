import { useTranslation } from 'react-i18next';

/** How long the money lasts, `12 years` or `30 years or more`. */
export function useYearsText(years: number): (lasted: number) => string {
  const { t } = useTranslation();
  return lasted =>
    lasted >= years
      ? t('{{count}} years or more', {
          count: years,
          defaultValue_one: '{{count}} year or more',
        })
      : t('{{count}} years', {
          count: lasted,
          defaultValue_one: '{{count}} year',
        });
}
