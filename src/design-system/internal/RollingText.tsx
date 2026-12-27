import { useState } from 'react';

import { css } from '@emotion/css';

import { motion, prefersLessMotion } from '../motion';
import { VisuallyHidden } from '../primitives/VisuallyHidden';

import { wasPressed } from './movement/watch';

type RollingTextProps = {
  text: string;
  /** Decides whether the digits roll up or down. */
  value: number;
  /** The edge that stays where it is. Digits keep their place from there. */
  anchor?: 'start' | 'end';
};

const slotClass = css({
  position: 'relative',
  display: 'inline-block',
  whiteSpace: 'pre',
  flex: 'none',
  maskImage: 'linear-gradient(transparent, currentColor 20% 80%, transparent)',
});
// What a shorter number leaves behind stood before it in a column that ends at one edge, and after it elsewhere.
const restAfterClass = css({
  display: 'inline-flex',
  width: 0,
  whiteSpace: 'pre',
});
const restBeforeClass = css({
  display: 'none',
  '[data-side="end"] &': {
    display: 'inline-flex',
    justifyContent: 'flex-end',
    width: 0,
    whiteSpace: 'pre',
  },
});
const oldClass = css({ position: 'absolute', inset: 0, textAlign: 'center' });
const inUp = css({ display: 'inline-block', ...motion.digitInUp });
const inDown = css({ display: 'inline-block', ...motion.digitInDown });
const outUp = css({ display: 'inline-block', ...motion.digitOutUp });
const outDown = css({ display: 'inline-block', ...motion.digitOutDown });

/** Text whose digits roll to their new value. The first time it is simply there. */
export function RollingText({ text, value, anchor = 'end' }: RollingTextProps) {
  const [shown, setShown] = useState({ text, value });
  const [previous, setPrevious] = useState<string | null>(null);
  const [goesUp, setGoesUp] = useState(true);

  if (shown.text !== text) {
    setPrevious(prefersLessMotion() || !wasPressed() ? null : shown.text);
    setGoesUp(value >= shown.value);
    setShown({ text, value });
  }
  if (previous === null) return text;

  const isFromEnd = anchor === 'end';
  const isShorter = previous.length > text.length;
  // From the end, 1,000 to 999 moves the right digits.
  const offset = isFromEnd ? previous.length - text.length : 0;
  const rest = (
    <span className={isFromEnd ? restBeforeClass : restAfterClass}>
      <span className={slotClass}>
        <span className={goesUp ? outUp : outDown}>
          {isFromEnd ? previous.slice(0, offset) : previous.slice(text.length)}
        </span>
      </span>
    </span>
  );
  return (
    <>
      <VisuallyHidden>{text}</VisuallyHidden>
      <span aria-hidden onAnimationEnd={() => setPrevious(null)}>
        {isShorter && isFromEnd && rest}
        {[...text].map((character, index) => {
          const old = previous[index + offset] ?? '';
          const key = `${isFromEnd ? text.length - index : index}-${character}`;
          if (old === character) return <span key={key}>{character}</span>;
          return (
            <span key={key} className={slotClass}>
              <span className={goesUp ? inUp : inDown}>{character}</span>
              <span className={`${oldClass} ${goesUp ? outUp : outDown}`}>
                {old}
              </span>
            </span>
          );
        })}
        {isShorter && !isFromEnd && rest}
      </span>
    </>
  );
}
