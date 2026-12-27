import { useTranslation } from 'react-i18next';

import { Icon, Inline, Text, VisuallyHidden } from '@/design-system';
import { useNoteTip } from '@/features/notes';

type NameWithNoteProps = {
  name: string;
  noteId: string;
};

/** The name of a category, with a sign when it has a note. The sheet shows the note itself. */
export function NameWithNote({ name, noteId }: NameWithNoteProps) {
  const { t } = useTranslation();
  const note = useNoteTip(noteId);
  if (!note) return <Text wrap="truncate">{name}</Text>;
  return (
    <Inline as="span" gap={8}>
      <Text wrap="truncate">{name}</Text>
      <Text tone="soft">
        <Icon name="note" size={15} />
        <VisuallyHidden>{t('with a note')}</VisuallyHidden>
      </Text>
    </Inline>
  );
}
