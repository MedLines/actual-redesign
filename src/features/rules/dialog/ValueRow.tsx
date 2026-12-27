import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { IconButton, theme } from '@/design-system';

type ValueRowProps = {
  children: ReactNode;
  removeLabel: string;
  /** Left out for the only one, which has to stay. */
  onRemove?: () => void;
};

const rowClass = css({
  display: 'flex',
  alignItems: 'start',
  gap: theme.space[8],
  '& > :first-child': { flex: 1, minWidth: 0 },
});
const fieldsClass = css({
  display: 'grid',
  gridAutoFlow: 'column',
  gridAutoColumns: 'minmax(0, 1fr)',
  gap: theme.space[8],
});

/** Fields on a line that can be taken away. */
export function ValueRow({ children, removeLabel, onRemove }: ValueRowProps) {
  return (
    <div className={rowClass}>
      <div className={fieldsClass}>{children}</div>
      {onRemove && (
        <IconButton
          icon="close"
          label={removeLabel}
          look="quiet"
          onPress={onRemove}
        />
      )}
    </div>
  );
}
