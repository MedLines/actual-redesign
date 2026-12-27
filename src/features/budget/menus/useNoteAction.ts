import { useTranslation } from 'react-i18next';

import type { BudgetActionItem } from './actionTypes';

import { useNote } from '@/data';
import { useDialog } from '@/navigation';

/** Adds a note or opens the one there is. */
export function useNoteAction(noteId: string): BudgetActionItem {
  const { t } = useTranslation();
  const { data: note } = useNote(noteId);
  const { open } = useDialog('note');
  return {
    id: 'note',
    label: note ? t('Edit note') : t('Add a note'),
    opensDialog: true,
    onPress: () => open(noteId),
  };
}
