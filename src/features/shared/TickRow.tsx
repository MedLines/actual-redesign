import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { Checkbox, media, theme } from '@/design-system';

type TickRowProps = {
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
  /** What is picked. A press on it ticks the box. */
  children: ReactNode;
  /** At the end of the line, such as an amount. */
  end?: ReactNode;
};

const rowClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[12],
  minHeight: theme.space[32],
  '& > :first-child': { flex: 1, minWidth: 0 },
  [media.phone]: { minHeight: theme.space[48] },
});

/** One line of a list you pick from in a dialog. */
export function TickRow({ isSelected, onChange, children, end }: TickRowProps) {
  return (
    <div className={rowClass}>
      <Checkbox isSelected={isSelected} onChange={onChange}>
        {children}
      </Checkbox>
      {end}
    </div>
  );
}
