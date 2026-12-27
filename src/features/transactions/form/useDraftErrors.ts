import { useTranslation } from 'react-i18next';

import { leftToSplit, type TransactionDraft } from './transactionDraft';

import { useMoney } from '@/data';

export type DraftErrors = {
  account?: string;
  amount?: string;
  parts?: string;
};

/** What still has to be put right before a transaction can be saved. */
export function useDraftErrors(): (draft: TransactionDraft) => DraftErrors {
  const { t } = useTranslation();
  const { format } = useMoney();
  return draft => {
    const errors: DraftErrors = {};
    if (draft.accountId === null) errors.account = t('Choose an account.');
    if (draft.amount === null) errors.amount = t('Type an amount.');
    const left = leftToSplit(draft);
    if (draft.parts.length > 0 && left !== 0) {
      errors.parts =
        left > 0
          ? t('{{amount}} is still to be split.', { amount: format(left) })
          : t('The parts are {{amount}} too much.', { amount: format(-left) });
    }
    return errors;
  };
}
