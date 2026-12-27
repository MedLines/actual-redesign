import { css } from '@emotion/css';

import { BesideNumber } from './BesideNumber';
import { displayStyle } from './displayStyle';
import { RollingText } from './RollingText';

type FigureProps = { text: string; unit?: string };

const figureClass = css({
  ...displayStyle,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
});

/** A big value that is not money, with its unit small after it. */
export function Figure({ text, unit }: FigureProps) {
  const isWord = unit !== undefined && /^\p{L}/u.test(unit);
  return (
    <span className={figureClass}>
      <RollingText text={text} value={parseFloat(text) || 0} anchor="start" />
      {unit !== undefined && (
        <BesideNumber number={text} look={isWord ? 'word' : 'small'}>
          {unit}
        </BesideNumber>
      )}
    </span>
  );
}
