import { useTranslation } from 'react-i18next';

import { useNoteFields } from './useNoteFields';

/**
 * What a note says, as Markdown, or `null` without one. For a category in one
 * month it is the note of every month and the one of that month.
 */
export function useNoteTip(noteId: string): string | null {
  const { t } = useTranslation();
  const fields = useNoteFields(noteId) ?? [];
  const texts = fields
    .filter(({ note }) => note)
    .map(({ note, month }) =>
      month ? t('**{{month}}:** {{note}}', { month, note }) : note,
    );
  return texts.length > 0 ? texts.join('\n\n') : null;
}
