import type { ReactNode } from 'react';
import {
  Button,
  DropIndicator,
  GridList,
  GridListItem,
  useDragAndDrop,
} from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { media, theme } from '../theme';

import { Icon } from './Icon';

const { color, corner, shadow, space, weight } = theme;

export type ReorderableItem = {
  id: string;
  /** Its name, for a screen reader while it moves. */
  label: string;
  content: ReactNode;
  /** At the end, such as a `Switch`. */
  end?: ReactNode;
};

type ReorderableListProps = {
  label: string;
  items: readonly ReorderableItem[];
  /** Gets every id in the new order. */
  onReorder: (ids: string[]) => void;
};

const listClass = css({ outline: 'none' });
const itemClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  minHeight: '40px',
  paddingRight: space[8],
  borderRadius: corner.row,
  background: color.card,
  outline: 'none',
  '&[data-hovered]': { background: color.rowHover },
  '&[data-focus-visible]': {
    outline: `2px solid ${color.focus}`,
    outlineOffset: '-2px',
  },
  '&[data-dragging]': { opacity: 0.4 },
  [media.phone]: { minHeight: space[48] },
});
const handleClass = css({
  display: 'grid',
  placeItems: 'center',
  width: space[32],
  height: '40px',
  borderRadius: corner.small,
  color: color.inkFaint,
  cursor: 'grab',
  touchAction: 'none',
});
const contentClass = css({ flex: 1, minWidth: 0 });
const indicatorClass = css({
  '&[data-drop-target]': {
    height: '2px',
    marginInline: space[8],
    borderRadius: corner.full,
    background: color.ink,
  },
});
const previewClass = css({
  padding: `${space[8]} ${space[16]}`,
  borderRadius: corner.row,
  background: color.card,
  boxShadow: shadow.dragged,
  fontWeight: weight.medium,
});

/**
 * A list a person puts in order: by dragging a handle, or with the keyboard.
 * Enter on the handle picks a row up, the arrows move it, Enter puts it down.
 */
export function ReorderableList({
  label,
  items,
  onReorder,
}: ReorderableListProps) {
  const { t } = useTranslation();
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: keys =>
      [...keys].map(key => ({
        'text/plain': items.find(item => item.id === key)?.label ?? '',
      })),
    onReorder: ({ keys, target }) => {
      const rest = items
        .map(item => item.id)
        .filter(itemId => !keys.has(itemId));
      const at =
        rest.indexOf(String(target.key)) +
        (target.dropPosition === 'after' ? 1 : 0);
      onReorder(rest.toSpliced(at, 0, ...[...keys].map(String)));
    },
    renderDropIndicator: target => (
      <DropIndicator target={target} className={indicatorClass} />
    ),
    renderDragPreview: dragged => (
      <div className={previewClass}>{dragged[0]?.['text/plain']}</div>
    ),
  });
  return (
    <GridList
      className={listClass}
      aria-label={label}
      items={items}
      dependencies={[items]}
      dragAndDropHooks={dragAndDropHooks}
      keyboardNavigationBehavior="tab"
    >
      {item => (
        <GridListItem id={item.id} textValue={item.label} className={itemClass}>
          <Button
            slot="drag"
            className={handleClass}
            aria-label={t('Move {{name}}', { name: item.label })}
          >
            <Icon name="grip" size={16} />
          </Button>
          <span className={contentClass}>{item.content}</span>
          {item.end}
        </GridListItem>
      )}
    </GridList>
  );
}
