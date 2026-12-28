import { useTranslation } from 'react-i18next';

import { StatusPage } from './StatusPage';

/** While a budget from Actual is read, which takes a moment. */
export function OpeningPage() {
  const { t } = useTranslation();
  return (
    <StatusPage icon="folder" title={t('Opening your budget…')}>
      {t('It is read in this browser.')}
    </StatusPage>
  );
}
