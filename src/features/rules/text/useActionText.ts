import { useTranslation } from 'react-i18next';

import { useActionNames } from './useActionNames';

import {
  calculationOf,
  type RuleAction,
  useAccounts,
  useCategoryGroups,
  useMoney,
  usePayees,
} from '@/data';
import type { Hue, IconName } from '@/design-system';
import { useCategoryPicture, useDayText } from '@/features/shared';

export type ActionText = {
  /** `Call it Shell` */
  text: string;
  hue: Hue;
  icon?: IconName;
};

type Named = { id: string; name: string };
const nameIn = (items: readonly Named[] | undefined, id: string | null) =>
  items?.find(item => item.id === id)?.name;

/** Writes what one action of a rule does, with the picture that goes with it. */
export function useActionText(): (action: RuleAction) => ActionText {
  const { t } = useTranslation();
  const money = useMoney();
  const dayText = useDayText();
  const pictureOf = useCategoryPicture();
  const { data: accounts } = useAccounts();
  const { data: payees } = usePayees();
  const { data: groups } = useCategoryGroups();
  const names = useActionNames();
  const nothing = t('nothing');

  return action => {
    const plain = (icon: IconName, text: string): ActionText => ({
      hue: 'gray',
      icon,
      text,
    });
    switch (action.op) {
      case 'delete-transaction':
        return plain('trash', t('Delete it'));
      case 'link-schedule':
        return plain('calendar-clock', t('Link to schedule'));
      case 'prepend-notes':
        return plain('note', t('Start with {{note}}', { note: action.value }));
      case 'append-notes':
        return plain('note', t('Add {{note}}', { note: action.value }));
      case 'set-split-amount':
        return plain('split', t('Split it'));
      case 'set':
        break;
    }
    const calculation = calculationOf(action);
    if (calculation) {
      return plain(
        'pencil',
        t('{{action}} to {{calculation}}', {
          action: names[action.field],
          calculation,
        }),
      );
    }
    switch (action.field) {
      case 'category':
        return {
          ...pictureOf(action.value),
          text:
            nameIn(
              groups?.flatMap(({ categories }) => categories),
              action.value,
            ) ?? t('No category'),
        };
      case 'payee':
        return plain(
          'store',
          t('Call it {{name}}', {
            name: nameIn(payees, action.value) ?? nothing,
          }),
        );
      case 'payee_name':
        return plain('store', t('Call it {{name}}', { name: action.value }));
      case 'account':
        return plain(
          'bank',
          t('Move it to {{account}}', {
            account: nameIn(accounts, action.value) ?? nothing,
          }),
        );
      case 'notes':
        return plain('note', t('Note {{note}}', { note: action.value }));
      case 'date':
        return plain(
          'calendar',
          t('Date it {{date}}', { date: dayText(action.value) }),
        );
      case 'amount':
        return plain(
          'swap',
          t('Make it {{amount}}', { amount: money.format(action.value) }),
        );
      case 'cleared':
        return plain(
          'check',
          action.value ? t('Mark it cleared') : t('Mark it uncleared'),
        );
    }
  };
}
