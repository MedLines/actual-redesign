import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { theme } from '../theme';

const { color, corner, space, text, weight } = theme;

type StepListProps = {
  /** One thing in each step. A `CategoryIcon` as `picture` takes the place of the number, and a line then joins the steps. */
  steps: readonly { id: string; content: ReactNode; picture?: ReactNode }[];
};

const listClass = css({ display: 'grid', gap: space[12] });
const stepClass = css({ display: 'flex', gap: space[12] });
const numberClass = css({
  display: 'grid',
  flex: 'none',
  placeItems: 'center',
  width: '20px',
  height: '20px',
  borderRadius: corner.full,
  background: color.track,
  color: color.inkMid,
  fontSize: text.small,
  fontWeight: weight.medium,
});
const pictureClass = css({
  position: 'relative',
  flex: 'none',
  'li:not(:last-child) > &::after': {
    content: '""',
    position: 'absolute',
    top: '100%',
    left: '50%',
    width: '1px',
    height: space[12],
    background: color.line,
  },
});
const besidePictureClass = css({ alignSelf: 'center', minWidth: 0 });

/** Instructions to follow in order, such as how to export from another app, or what happened one after the other. */
export function StepList({ steps }: StepListProps) {
  return (
    <ol className={listClass}>
      {steps.map((step, index) => (
        <li key={step.id} className={stepClass}>
          {step.picture ? (
            <span className={pictureClass}>{step.picture}</span>
          ) : (
            <span className={numberClass} aria-hidden>
              {index + 1}
            </span>
          )}
          <div className={step.picture ? besidePictureClass : undefined}>
            {step.content}
          </div>
        </li>
      ))}
    </ol>
  );
}
