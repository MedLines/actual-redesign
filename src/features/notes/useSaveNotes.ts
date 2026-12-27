import { useTranslation } from 'react-i18next';

import { useBatch, useNoteActions, usePending, useUndo } from '@/data';
import { toast } from '@/design-system';

type ChangedNote = { noteId: string; note: string };

/** Saves notes as one change, and says so with a way back. */
export function useSaveNotes() {
  const { t } = useTranslation();
  const { updateNote } = useNoteActions();
  const { batchBudgetUpdates } = useBatch();
  const { undo } = useUndo();

  return usePending(async (changed: readonly ChangedNote[]) => {
    if (changed.length === 0) return;
    await batchBudgetUpdates(async () => {
      for (const { noteId, note } of changed) await updateNote(noteId, note);
    });
    const isDeleted = changed.every(({ note }) => note === '');
    toast({
      text: isDeleted ? t('Note deleted') : t('Note saved'),
      action: { label: t('Undo'), onPress: () => void undo() },
    });
  });
}
