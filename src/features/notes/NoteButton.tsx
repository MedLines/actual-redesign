import { useTranslation } from 'react-i18next';

import { useNoteTip } from './useNoteTip';

import { IconButton, Markdown } from '@/design-system';
import { useDialog } from '@/navigation';

type NoteButtonProps = {
  noteId: string;
  /** What the note is about, for screen readers. */
  name: string;
  /** Without a note it comes when you point at the row, to add one. */
  canAdd?: boolean;
};

/** Shows the note when you point at it, and opens it when you press it. */
export function NoteButton({ noteId, name, canAdd = false }: NoteButtonProps) {
  const { t } = useTranslation();
  const note = useNoteTip(noteId);
  const { open } = useDialog('note');
  if (!note && !canAdd) return null;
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
