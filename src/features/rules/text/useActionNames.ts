import { useTranslation } from 'react-i18next';

import type { ActionKind } from '../dialog/ruleDraft';

export function useActionNames(): Record<ActionKind, string> {
  const { t } = useTranslation();
  return {
    category: t('Set category'),
    payee: t('Set payee'),
    payee_name: t('Set payee name'),
    notes: t('Set note'),
    'prepend-notes': t('Add before the note'),
    'append-notes': t('Add after the note'),
    account: t('Set account'),
    date: t('Set date'),
    amount: t('Set amount'),
    cleared: t('Set cleared'),
    'link-schedule': t('Link to a schedule'),
    'delete-transaction': t('Delete it'),
    split: t('Split into parts'),
  };
}
