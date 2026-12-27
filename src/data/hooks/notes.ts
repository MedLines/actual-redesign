import type { Note } from '../types';

import { useSourceQuery } from './BudgetSourceContext';
import type { SourceQuery } from './ReadCache';

export const notesRead: SourceQuery<Note[]> = {
  key: ['notes'],
  kinds: ['notes'],
  read: source => source.getNotes(),
};

/** Every note. See `Note` for what their ids stand for. */
export function useNotes() {
  return useSourceQuery(notesRead);
}

/** One note, `null` when there is none. */
export function useNote(id: string) {
  return useSourceQuery<Note | null>({
    key: ['note', id],
    kinds: ['notes'],
    read: source => source.getNote(id),
  });
}
