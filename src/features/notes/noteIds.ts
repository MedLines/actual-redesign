const monthPart = /^(.+)-(\d{4}-\d{2})$/;

export type NoteTarget = {
  /** What it is about in every month, `null` for the note of a month itself. */
  subjectId: string | null;
  /** Set when the note belongs to one month. */
  month: string | null;
};

/** Takes the id of a note apart: `<category>-2026-12` or `budget-2026-12`. */
export function readNoteId(noteId: string): NoteTarget {
  const [, subject = noteId, month = null] = monthPart.exec(noteId) ?? [];
  return { subjectId: subject === 'budget' ? null : subject, month };
}
