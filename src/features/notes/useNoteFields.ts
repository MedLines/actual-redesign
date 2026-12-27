import { useTranslation } from 'react-i18next';

import { readNoteId } from './noteIds';

import { useNotes } from '@/data';
import { formatMonth } from '@/lib/months';

export type NoteFieldValue = {
  noteId: string;
  /** `null` when it is the only one, and the title says what it is about. */
  label: string | null;
  /** The name of the month, when it is about that month alone. */
  month: string | null;
  note: string;
};

/**
 * The notes to write together. A category in one month has two: for every
 * month, and for that month alone. `null` while they load.
 */
export function useNoteFields(noteId: string | null): NoteFieldValue[] | null {
  const { t } = useTranslation();
  const { data: notes } = useNotes();
  if (noteId === null || !notes) return null;

  const read = (id: string) => notes.find(note => note.id === id)?.note ?? '';
  const { subjectId, month } = readNoteId(noteId);
  if (subjectId === null || month === null) {
    return [{ noteId, label: null, month: null, note: read(noteId) }];
  }
  const monthName = formatMonth(month, 'MMMM');
  return [
    {
      noteId: subjectId,
      label: t('Every month'),
      month: null,
      note: read(subjectId),
    },
    {
      noteId,
      label: t('Only in {{month}}', { month: monthName }),
      month: monthName,
      note: read(noteId),
    },
  ];
}
