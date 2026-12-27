import { css } from '@emotion/css';

import { ChartMark } from '../internal/ChartMark';
import { extentOf } from '../internal/chartScale';
import { theme, type Hue } from '../theme';

type SparkColumnsProps = {
  /** What it shows, for screen readers. */
  label: string;
  /** About ten. */
  values: readonly number[];
  hue?: Hue;
  /** For what is below zero. */
  belowHue?: Hue;
};

const chartClass = css({
  position: 'relative',
  display: 'flex',
  gap: theme.space[2],
  width: '86px',
  height: '26px',
});
const placeClass = css({ position: 'relative', flex: 1 });
const lineClass = css({
  position: 'absolute',
  insetInline: 0,
  borderTop: `1px solid ${theme.color.line}`,
});

/** A few tiny columns in a row of a list: which way it went. To read values use `ColumnChart`. */
export function SparkColumns({
  label,
  values,
  hue = 'sky',
  belowHue = 'amber',
}: SparkColumnsProps) {
  const { low, range } = extentOf(values);
  const floor = `${(-low / range) * 100}%`;
  const ceiling = `${(1 + low / range) * 100}%`;
  return (
    <span role="img" aria-label={label} className={chartClass}>
      {[...values.entries()].map(([place, value]) => (
        <span key={place} className={placeClass}>
          <ChartMark
            hue={value < 0 ? belowHue : hue}
            length={Math.abs(value) / range}
            direction={value < 0 ? 'down' : 'up'}
            position={{
              position: 'absolute',
              insetInline: 0,
              ...(value < 0 ? { top: ceiling } : { bottom: floor }),
            }}
          />
        </span>
      ))}
      <span className={lineClass} style={{ bottom: floor }} />
    </span>
  );
}
