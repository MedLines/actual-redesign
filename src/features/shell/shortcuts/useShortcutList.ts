import { useTranslation } from 'react-i18next';

import { useHasBanks, useIsReadOnly } from '@/data';

type ShortcutSection = {
  title: string;
  /** What it does, and the keys with a space between them. */
  shortcuts: readonly (readonly [action: string, keys: string])[];
};

/** Every shortcut, in the columns of the list. */
export function useShortcutList(): ShortcutSection[][] {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const hasBanks = useHasBanks();
  const anywhere = {
    title: t('Anywhere'),
    shortcuts: [
      [t('Search everything'), 'Ctrl K'],
      [t('Open another budget'), 'Ctrl O'],
      [t('Add transaction'), 'N'],
      [t('Hide or show amounts'), 'H'],
      [t('Move what you focused'), 'Alt ↑ ↓'],
      [t('Undo'), 'Ctrl Z'],
      [t('Redo'), 'Ctrl Shift Z'],
      [t('Sync'), 'Ctrl S'],
      [t('Save a row'), 'Enter'],
      [t('Close'), 'Esc'],
    ],
  } as const;
  const budget = {
    title: t('Budget'),
    shortcuts: [
      [t('Month before or after'), '← →'],
      [t('This month'), '0'],
    ],
  } as const;
  const accounts = {
    title: t('Accounts'),
    shortcuts: [
      [t('Filter'), 'F'],
      [t('Next or previous row'), 'J K'],
      [t('Tick a row'), 'Space'],
      [t('Tick all'), 'Ctrl A'],
      ...(hasBanks ? [[t('Sync the bank'), 'Ctrl B'] as const] : []),
      [t('Import a file'), 'Ctrl I'],
    ],
  } as const;
  const ticked = {
    title: t('Ticked transactions'),
    shortcuts: [
      [t('Date'), 'E'],
      [t('Account'), 'A'],
      [t('Payee'), 'P'],
      [t('Notes'), 'N'],
      [t('Category'), 'C'],
      [t('Amount'), 'M'],
      [t('Cleared or not'), 'L'],
      [t('Link to a schedule'), 'S'],
      [t('Show only these'), 'F'],
      [t('Duplicate'), 'U'],
      [t('Make transfer'), 'R'],
      [t('Merge'), 'G'],
      [t('Delete'), 'D'],
    ],
  } as const;
  if (isReadOnly) {
    // The rest changes the budget.
    return [
      [
        {
          ...anywhere,
          shortcuts: [
            [t('Search everything'), 'Ctrl K'],
            [t('Open another budget'), 'Ctrl O'],
            [t('Hide or show amounts'), 'H'],
            [t('Close'), 'Esc'],
          ],
        },
      ],
      [budget],
      [
        {
          ...accounts,
          shortcuts: [[t('Filter'), 'F']],
        },
      ],
    ];
  }
  return [[anywhere], [budget, accounts], [ticked]];
}
