import { useTranslation } from 'react-i18next';

import { useActionText } from '../text/useActionText';

import type { RuleAction, RulePreview } from '@/data';

/** Says what a rule would change in one transaction, `Groceries, Note #work`. */
export function usePreviewText(): (preview: RulePreview) => string {
  const { t } = useTranslation();
  const actionText = useActionText();
  return ({ changes, deletes }) => {
    if (deletes) return t('Is deleted');
    const { subtransactions = [], schedule } = changes;
    const actions: RuleAction[] = [];
    const set = (action: RuleAction) => actions.push(action);
    if (changes.payee) set({ op: 'set', field: 'payee', value: changes.payee });
    else if (changes.payee_name) {
      set({ op: 'set', field: 'payee_name', value: changes.payee_name });
    }
    if (changes.category !== undefined && subtransactions.length === 0) {
      set({ op: 'set', field: 'category', value: changes.category });
    }
    if (changes.notes) set({ op: 'set', field: 'notes', value: changes.notes });
    if (changes.account) {
      set({ op: 'set', field: 'account', value: changes.account });
    }
    if (changes.date) set({ op: 'set', field: 'date', value: changes.date });
    if (changes.amount !== undefined) {
      set({ op: 'set', field: 'amount', value: changes.amount });
    }
    if (changes.cleared !== undefined) {
      set({ op: 'set', field: 'cleared', value: changes.cleared });
    }
    if (schedule) set({ op: 'link-schedule', value: schedule });
    const texts = actions.map(action => actionText(action).text);
    if (subtransactions.length > 0) {
      texts.unshift(
        t('Split into {{count}} parts', {
          count: subtransactions.length,
          defaultValue_one: 'Split into {{count}} part',
        }),
      );
    }
    return texts.join(', ');
  };
}
