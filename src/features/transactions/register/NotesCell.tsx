import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { EditableCell } from './EditableCell';

import { splitTextByTags } from '@/data';
import { type Hue, Tag, Text, theme } from '@/design-system';

type NotesCellProps = {
  notes: string | null;
  hueOfTag: (tag: string) => Hue;
  /** Under the payee, where it is less in sight. */
  isSmall?: boolean;
  onEdit?: () => void;
  /** Shows everything with this tag. */
  onPickTag?: (tag: string) => void;
};

const lineClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[4],
  width: '100%',
  minWidth: 0,
  overflow: 'hidden',
});

const restClass = css({ flex: '1 1 0', minWidth: 0 });

/** Words and tags in the order they were written. A tag can be pressed on its own. */
export function NotesCell({
  notes,
  hueOfTag,
  isSmall = false,
  onEdit,
  onPickTag,
}: NotesCellProps) {
  const { t } = useTranslation();
  const parts = splitTextByTags(notes ?? '').filter(
    ({ text }) => text.trim() !== '',
  );
  const endsWithTag = parts.at(-1)?.type === 'tag';
  if (parts.length === 0) {
    return <EditableCell label={t('Notes')} onPress={onEdit} />;
  }
  return (
    <span className={lineClass}>
      {parts.map(({ type, text }, index) => {
        const key = `${index} ${text}`;
        if (type === 'tag') {
          const name = text.replace(/^#/, '');
          return (
            <Tag
              key={key}
              name={name}
              hue={hueOfTag(name)}
              onPress={onPickTag && (() => onPickTag(name))}
            />
          );
        }
        return (
          <EditableCell
            key={key}
            isShrunk={index < parts.length - 1}
            onPress={onEdit}
          >
            <Text tone="soft" size={isSmall ? 'small' : 'body'}>
              {text.trim()}
            </Text>
          </EditableCell>
        );
      })}
      {endsWithTag && !isSmall && (
        <span className={restClass}>
          <EditableCell label={t('Notes')} onPress={onEdit} />
        </span>
      )}
    </span>
  );
}
