import { css } from '@emotion/css';

import { theme } from '../theme';

import { displayStyle, smallPartClass } from './displayStyle';
import { RollingText } from './RollingText';

type FigureProps = { text: string; unit?: string };

const figureClass = css({
  ...displayStyle,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
});
const wordClass = css({ marginLeft: theme.space[4] });

/** A big value that is not money, with its unit small after it. */
export function Figure({ text, unit }: FigureProps) {
  const isWord = unit !== undefined && /^\p{L}/u.test(unit);
  return (
    <span className={figureClass}>
      <RollingText text={text} value={parseFloat(text) || 0} />
      {unit !== undefined && (
        <span className={`${smallPartClass} ${isWord ? wordClass : ''}`}>
          {unit}
        </span>
      )}
    </span>
  );
}
