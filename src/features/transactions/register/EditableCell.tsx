import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { PlainButton, theme } from '@/design-system';

type EditableCellProps = {
  /** Names a cell that is empty. */
  label?: string;
  align?: 'start' | 'end';
  /** Only as wide as its words, when more stands behind it in the same cell. */
  isShrunk?: boolean;
  children?: ReactNode;
  /** Without it the cell only shows what it holds. */
  onPress?: () => void;
};

const boxClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[8],
  width: '100%',
  minWidth: 0,
  height: theme.size.row,
});
const shrunkClass = css({ width: 'auto' });
const endClass = css({ justifyContent: 'flex-end' });

/** A cell of the register. A press anywhere in it starts the editing there. */
export function EditableCell({
  label,
  align = 'start',
  isShrunk = false,
  children,
  onPress,
}: EditableCellProps) {
  if (!onPress) {
    return (
      <span
        data-cell-box
        className={`${boxClass} ${align === 'end' ? endClass : ''} ${isShrunk ? shrunkClass : ''}`}
      >
        {children}
      </span>
    );
  }
  return (
    <PlainButton
      isFullWidth={!isShrunk}
      label={children ? undefined : label}
      onPress={onPress}
    >
      <span className={`${boxClass} ${align === 'end' ? endClass : ''}`}>
        {children}
      </span>
    </PlainButton>
  );
}
