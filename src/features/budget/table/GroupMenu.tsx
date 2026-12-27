import { useTranslation } from 'react-i18next';

import { ActionMenu } from '../menus/ActionMenu';
import { useGroupActions } from '../menus/useGroupActions';

import type { CategoryGroupMonth } from '@/data';
import { NoteButton } from '@/features/notes';

/** The three dots of a group and its note. */
export function GroupMenu({
  group,
  month,
}: {
  group: CategoryGroupMonth;
  month: string;
}) {
  const { t } = useTranslation();
  const groups = useGroupActions(group, month);
  return (
    <>
      <ActionMenu
        label={t('{{name}} group', { name: group.name })}
        groups={groups}
      />
      <NoteButton noteId={group.id} name={group.name} />
    </>
  );
}
