import { useTranslation } from 'react-i18next';

import type { RepairedTransactions } from '@/data';

/** What a repair found, in one sentence for each thing. */
export function useRepairText(): (result: RepairedTransactions) => string {
  const { t } = useTranslation();
  return ({ splits, transfers, unbalanced }) => {
    const found = [
      splits > 0 &&
        t('Fixed {{count}} splits.', {
          count: splits,
          defaultValue_one: 'Fixed {{count}} split.',
        }),
      transfers > 0 &&
        t('Fixed {{count}} transfers.', {
          count: transfers,
          defaultValue_one: 'Fixed {{count}} transfer.',
        }),
      unbalanced.length > 0 &&
        t('{{count}} splits do not add up. Open them to correct the amounts.', {
          count: unbalanced.length,
          defaultValue_one:
            '{{count}} split does not add up. Open it to correct the amounts.',
        }),
    ].filter(Boolean);
    return found.length > 0 ? found.join(' ') : t('Nothing needs repair');
  };
}
