import { css } from '@emotion/css';

import { ChartMark } from '../internal/ChartMark';
import { paleShade, shadeColor, type HueShade } from '../internal/hueShade';
import { truncate } from '../internal/styles';
import { useChartTip } from '../internal/useChartTip';
import { Amount } from '../primitives/Amount';
import { useFormat } from '../primitives/FormatProvider';
import { theme, type Hue } from '../theme';

const { color, corner, hue, space, text, weight } = theme;

type ShareBarProps = {
  label: string;
  /** The parts of the whole, the largest first. */
  parts: readonly {
    id: string;
    label: string;
    hue: Hue;
    /** To tell it from others of the same hue. */
    shade?: HueShade;
    /** Whole cents, above zero. */
    value: number;
  }[];
};

const barClass = css({
  display: 'flex',
  gap: space[2],
  height: space[28],
  marginBottom: space[8],
  '& > span': { display: 'block', minWidth: '3px' },
  '& > span > span': { height: '100%', borderRadius: corner.slice },
});
const rowClass = css({
  display: 'grid',
  gridTemplateColumns: '10px minmax(0, 1fr) auto 40px',
  alignItems: 'center',
  gap: space[8],
  minHeight: space[24],
});
const dotClass = css({
  width: '10px',
  height: '10px',
  borderRadius: corner.full,
});
const dotColor = (shade: HueShade = 0) =>
  `linear-gradient(to top, ${shade ? paleShade(shade, 70) : hue.light}, ${shadeColor(shade)})`;
const nameClass = css({ ...truncate, color: color.inkMid });
const shareClass = css({
  color: color.inkSoft,
  fontSize: text.small,
  fontWeight: weight.regular,
  textAlign: 'right',
});

/** One bar cut into the parts of a whole, with the parts listed below it. For parts that change over time use `StackedColumnChart`. */
export function ShareBar({ label, parts }: ShareBarProps) {
  const { formatAmount } = useFormat();
  const { tipFor, tip } = useChartTip();
  const total = parts.reduce((sum, part) => sum + part.value, 0) || 1;
  return (
    <figure role="group" aria-label={label}>
      <div className={barClass} aria-hidden>
        {parts.map(part => (
          <span
            key={part.id}
            style={{ flex: `${part.value} 1 0` }}
            {...tipFor(`${part.label}: ${formatAmount(part.value)}`)}
          >
            <ChartMark
              hue={part.hue}
              shade={part.shade}
              length={1}
              direction="along"
              position={{ height: '100%' }}
            />
          </span>
        ))}
      </div>
      <ul>
        {parts.map(part => (
          <li key={part.id} className={rowClass}>
            <span
              className={dotClass}
              data-hue={part.hue}
              style={{ background: dotColor(part.shade) }}
            />
            <span className={nameClass}>{part.label}</span>
            <Amount value={part.value} fraction="hide" />
            <span className={shareClass}>
              {Math.round((part.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
      {tip}
    </figure>
  );
}
