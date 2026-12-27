import { useTranslation } from 'react-i18next';

import type { PayeeGroupId } from './payeeGroups';

export function usePayeeGroupTitle(): (id: PayeeGroupId) => string {
  const { t } = useTranslation();
  const titles: Record<PayeeGroupId, string> = {
    favourites: t('Favorites'),
    paid: t('You pay'),
    income: t('Pays you'),
    unused: t('Never used'),
  };
  return id => titles[id];
}
