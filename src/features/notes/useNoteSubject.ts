import { useTranslation } from 'react-i18next';

import { readNoteId } from './noteIds';

import { useAccounts, useCategoryGroups } from '@/data';
import { formatMonth } from '@/lib/months';

/** The name of what a note is about. See `Note` in `@/data` for its ids. */
export function useNoteSubject(noteId: string): string {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const { data: groups = [] } = useCategoryGroups();

  const { subjectId, month } = readNoteId(noteId);
  if (subjectId === null && month) return formatMonth(month, 'MMMM');

  const account = accounts.find(({ id }) => `account-${id}` === subjectId);
  const category = groups
    .flatMap(group => [group, ...group.categories])
    .find(({ id }) => id === subjectId);
  return account?.name ?? category?.name ?? t('this item');
}
