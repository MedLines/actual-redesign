import { useState } from 'react';

import { css } from '@emotion/css';

import { motion, prefersLessMotion } from '../motion';
import { VisuallyHidden } from '../primitives/VisuallyHidden';

import { wasPressed } from './movement/watch';

type RollingTextProps = {
  text: string;
  /** Decides whether the digits roll up or down. */
  value: number;
};

const slotClass = css({
  position: 'relative',
  display: 'inline-block',
  whiteSpace: 'pre',
  maskImage: 'linear-gradient(transparent, currentColor 20% 80%, transparent)',
});
const oldClass = css({ position: 'absolute', inset: 0, textAlign: 'center' });
const inUp = css({ display: 'inline-block', ...motion.digitInUp });
const inDown = css({ display: 'inline-block', ...motion.digitInDown });
const outUp = css(motion.digitOutUp);
const outDown = css(motion.digitOutDown);

/** Text whose digits roll to their new value. The first time it is simply there. */
export function RollingText({ text, value }: RollingTextProps) {
  const [shown, setShown] = useState({ text, value });
  const [previous, setPrevious] = useState<string | null>(null);
  const [goesUp, setGoesUp] = useState(true);

  if (shown.text !== text) {
    setPrevious(prefersLessMotion() || !wasPressed() ? null : shown.text);
    setGoesUp(value >= shown.value);
    setShown({ text, value });
  }
  if (previous === null) return text;

  // Digits keep their place from the end, so 1,000 to 999 moves the right ones.
  const offset = previous.length - text.length;
  return (
    <>
      <VisuallyHidden>{text}</VisuallyHidden>
      <span aria-hidden onAnimationEnd={() => setPrevious(null)}>
        {[...text].map((character, index) => {
          const old = previous[index + offset] ?? '';
          const key = `${text.length - index}-${character}`;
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
      </span>
    </>
  );
}
