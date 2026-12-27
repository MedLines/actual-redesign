import { useTranslation } from 'react-i18next';

import { useNoteTip } from './useNoteTip';

import { useIsReadOnly } from '@/data';
import { IconButton, Markdown, Popover } from '@/design-system';
import { useDialog } from '@/navigation';

type NoteButtonProps = {
  noteId: string;
  /** What the note is about, for screen readers. */
  name: string;
  /** Without a note it comes when you point at the row, to add one. */
  canAdd?: boolean;
};

/** Shows the note when you point at it, and opens it when you press it: to write, or only to read. */
export function NoteButton({ noteId, name, canAdd = false }: NoteButtonProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const note = useNoteTip(noteId);
  const { open } = useDialog('note');
  if (!note && (!canAdd || isReadOnly)) return null;
  if (note && isReadOnly) {
    const title = t('Note for {{name}}', { name });
    return (
      <Popover
        title={title}
        trigger={
          <IconButton icon="note" label={title} size="small" look="quiet" />
        }
      >
        <Markdown>{note}</Markdown>
      </Popover>
    );
  }
  return (
    <IconButton
      icon="note"
      label={
        note
          ? t('Note for {{name}}', { name })
          : t('Add a note for {{name}}', { name })
      }
      tip={note ? <Markdown>{note}</Markdown> : undefined}
      size="small"
      appears={note ? 'always' : 'onRowHover'}
      look="quiet"
      onPress={() => open(noteId)}
    />
  );
}
