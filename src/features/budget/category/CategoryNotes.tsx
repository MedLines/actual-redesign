import { useTranslation } from 'react-i18next';

import { NoteField } from '@/features/notes';
import { formatMonth } from '@/lib/months';

/** The note of the category and the one for this month alone. */
export function CategoryNotes({
  categoryId,
  month,
}: {
  categoryId: string;
  month: string;
}) {
  const { t } = useTranslation();
  return (
    <>
      <NoteField noteId={categoryId} label={t('Notes')} />
      <NoteField
        noteId={`${categoryId}-${month}`}
        label={t('Only in {{month}}', { month: formatMonth(month, 'MMMM') })}
      />
    </>
  );
}
