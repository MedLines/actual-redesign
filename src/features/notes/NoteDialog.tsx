import { NoteForm } from './NoteForm';
import { useNoteFields } from './useNoteFields';

import { useFormDialog } from '@/navigation';

/** Writes the note of a month, a group, a category or an account. */
export function NoteDialog() {
  const { key, isOpen, itemId, close } = useFormDialog('note');
  const fields = useNoteFields(itemId);
  if (itemId === null || fields === null) return null;
  return (
    <NoteForm
      key={key}
      noteId={itemId}
      savedFields={fields}
      isOpen={isOpen}
      onClose={close}
    />
  );
}
