import { useTranslation } from 'react-i18next';

import type { AccountSide } from './accountTree';

export function useAccountSideNames(): Record<AccountSide, string> {
  const { t } = useTranslation();
  return { onbudget: t('On budget'), offbudget: t('Off budget') };
}
