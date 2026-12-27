import type { ReactNode } from 'react';

import { css } from '@emotion/css';

type SwitchedProps = {
  /** What is chosen. Another one brings its content in. */
  id: string;
  /** Its place among the choices, which decides the side it comes from. */
  order: number;
  /** `y` when the choices stand under each other, `z` for steps that lie behind each other. */
  axis?: 'x' | 'y' | 'z';
  children: ReactNode;
};

const placeClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: 'inherit',
  minWidth: 0,
});

/** What a `Segmented` or a pair of arrows changes. The new content comes in from the side of the choice, while the old one fades. */
export function Switched({ id, order, axis, children }: SwitchedProps) {
  return (
    <div
      key={id}
      className={placeClass}
      data-moves="place"
      data-order={order}
      data-axis={axis}
    >
      {children}
    </div>
  );
}
