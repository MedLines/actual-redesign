import { css } from '@emotion/css';

import { useChartTip } from '../internal/useChartTip';
import { theme, type Hue } from '../theme';

const { color, corner, hue: hueColor } = theme;

type OutcomeChartProps = {
  label: string;
  /** The best first. */
  outcomes: readonly {
    id: string;
    /** It ends well. */
    isGood: boolean;
    /** What it says when you point at it. */
    label: string;
  }[];
  hue?: Hue;
};

const chartClass = css({
  display: 'flex',
  height: '52px',
  '& > span': { flex: '1 1 0', minWidth: 0 },
  '& > span::before': {
    content: '""',
    display: 'block',
    width: '2px',
    maxWidth: '60%',
    height: '100%',
    borderRadius: corner.bar,
    background: hueColor.base,
  },
});
const restClass = css({ '&&::before': { background: color.line } });

/** Many possible futures as thin lines, with the ones that end well in colour. */
export function OutcomeChart({
  label,
  outcomes,
  hue = 'leaf',
}: OutcomeChartProps) {
  const { tipFor, tip } = useChartTip();
  return (
    <figure role="group" aria-label={label}>
      <div className={chartClass} data-hue={hue}>
        {outcomes.map(outcome => (
          <span
            key={outcome.id}
            className={outcome.isGood ? undefined : restClass}
            {...tipFor(outcome.label)}
          />
        ))}
      </div>
      {tip}
    </figure>
  );
}
