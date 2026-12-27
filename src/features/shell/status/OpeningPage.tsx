import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { StatusPage } from './StatusPage';

/** By then it is not slow but waiting: another tab holds the budget. */
const LONG_WAIT = 4000;

/** While a budget from Actual is read, which takes a moment. */
export function OpeningPage() {
  const { t } = useTranslation();
  const [isLong, setIsLong] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setIsLong(true), LONG_WAIT);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <StatusPage icon="folder" title={t('Opening your budget…')}>
      {isLong
        ? t('If it is open in another tab, close that tab.')
        : t('It is read in this browser.')}
    </StatusPage>
  );
}
