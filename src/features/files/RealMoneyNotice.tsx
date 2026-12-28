import { useTranslation } from 'react-i18next';

import { Notice } from '@/design-system';

/** What someone has to know before they put work in a budget here. */
export function RealMoneyNotice() {
  const { t } = useTranslation();
  return (
    <Notice hue="sky" icon="alert">
      {t('Saved only in this browser. Keep using Actual for your real money.')}
    </Notice>
  );
}
