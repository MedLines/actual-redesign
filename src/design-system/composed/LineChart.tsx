import { Fragment } from 'react';

import { css } from '@emotion/css';

import { ChartAxis } from '../internal/ChartAxis';
import {
  fillClassFor,
  plotHeights,
  type ChartHeight,
} from '../internal/chartHeight';
import { stackLines } from '../internal/chartLines';
import { extentOf, roundSteps, valueRoom } from '../internal/chartScale';
import { ChartSlot } from '../internal/ChartSlot';
import { ChartValue } from '../internal/ChartValue';
import { paleShade, shadeColor, type HueShade } from '../internal/hueShade';
import { useChartTip } from '../internal/useChartTip';
import { useFormat } from '../primitives/FormatProvider';
import { theme, type Hue } from '../theme';

const { color, corner, hue, space, text } = theme;

export type LineSeries = {
  id: string;
  label: string;
  hue: Hue;
  /** To tell it from others of the same hue. Give the `ChartLegend` the same one. */
  shade?: HueShade;
  /** Whole cents, one for each point. Leave out what is not known yet. */
  values: readonly (number | null)[];
  /** `quiet` is what the main line is compared with, such as last month. */
  look?: 'main' | 'quiet';
};

type LineChartProps = {
  label: string;
  points: readonly { id: string; label: string; axisLabel?: string }[];
  series: readonly LineSeries[];
  /** `area` fills what is under a line. Several areas stand on top of each other. */
  kind?: 'line' | 'area';
  /** From this point on it is still to come, and drawn paler. */
  expectedFrom?: string;
  /** Writes the values of the main lines at their points, where they fit. */
  areValuesShown?: boolean;
  height?: ChartHeight;
  onSelect?: (id: string) => void;
};

// The lines start after the amounts at the side.
const scaleWidth = space[48];
const plotClass = css({
  position: 'relative',
  borderBottom: `1px solid ${color.line}`,
});
const svgClass = css({
  position: 'absolute',
  insetBlock: 0,
  left: scaleWidth,
  width: `calc(100% - ${scaleWidth})`,
  height: '100%',
  overflow: 'visible',
});
const stepClass = css({
  position: 'absolute',
  insetInline: 0,
  borderTop: `1px solid ${color.line}`,
  color: color.inkSoft,
  fontSize: text.small,
  lineHeight: '18px',
  pointerEvents: 'none',
});
const slotsClass = css({
  position: 'absolute',
  inset: 0,
  left: scaleWidth,
  display: 'flex',
  '& > span:hover::before': {
    content: '""',
    position: 'absolute',
    insetBlock: 0,
    left: '50%',
    width: '1px',
    background: color.inkFaint,
  },
});
const dotClass = css({
  position: 'absolute',
  left: '50%',
  width: '8px',
  height: '8px',
  borderRadius: corner.full,
  boxShadow: `0 0 0 2px ${color.card}`,
  opacity: 0,
  transform: 'translate(-50%, 50%)',
  '*:hover > &, *:focus-visible &': { opacity: 1 },
});
type Point = { x: number; top: number; bottom: number };

const pathOf = (points: readonly Point[], side: 'top' | 'bottom') =>
  points.map(point => `${point.x} ${point[side]}`).join('L');

/** Values over time as lines: several categories, or this month against the last. One value alone is a `ColumnChart`. */
export function LineChart({
  label,
  points,
  series,
  kind = 'line',
  expectedFrom,
  areValuesShown = false,
  height = 'medium',
  onSelect,
}: LineChartProps) {
  const { formatAmount } = useFormat();
  const { tipFor, tip } = useChartTip();
  const lines = stackLines(series, kind === 'area');
  const { low, high, ...extent } = extentOf(
    lines.flatMap(line =>
      line.points.flatMap(point => (point ? [point.top] : [])),
    ),
  );
  const range = extent.range / (areValuesShown ? valueRoom : 1);
  const y = (value: number) => 100 - ((value - low) / range) * 100;
  const x = (index: number) => ((index + 0.5) * 100) / points.length;
  const expectedIndex = points.findIndex(point => point.id === expectedFrom);
  const splitAt = expectedIndex === -1 ? points.length : expectedIndex;

  const drawn = (line: (typeof lines)[number], from: number, to: number) =>
    line.points.slice(from, to).flatMap((point, offset) =>
      point
        ? [
            {
              x: x(from + offset),
              top: y(point.top),
              bottom: y(point.bottom),
            },
          ]
        : [],
    );

  return (
    <figure role="group" aria-label={label} className={fillClassFor(height)}>
      <div className={plotClass} style={{ height: plotHeights[height] }}>
        <svg
          className={svgClass}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
        >
          {lines.map(line =>
            [
              { part: drawn(line, 0, splitAt), isExpected: false },
              {
                part: drawn(line, Math.max(0, splitAt - 1), points.length),
                isExpected: true,
              },
            ]
              .filter(({ part }) => part.length > 1)
              .map(({ part, isExpected }) => {
                const isPale = isExpected || line.look === 'quiet';
                const { shade = 0 } = line;
                const paleColor = shade ? paleShade(shade, 34) : hue.pale;
                const wash = isPale ? hue.wash : hue.washStrong;
                return (
                  <g key={`${line.id}-${isExpected}`} data-hue={line.hue}>
                    {kind === 'area' && (
                      <path
                        d={`M${pathOf(part, 'top')}L${pathOf([...part].reverse(), 'bottom')}Z`}
                        fill={shade ? paleShade(shade, isPale ? 15 : 36) : wash}
                      />
                    )}
                    <path
                      d={`M${pathOf(part, 'top')}`}
                      fill="none"
                      stroke={isPale ? paleColor : shadeColor(shade)}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                );
              }),
          )}
        </svg>
        {roundSteps(high).map(step => (
          <span
            key={step}
            className={stepClass}
            style={{ top: `${y(step)}%` }}
            aria-hidden
          >
            {formatAmount(step, { fraction: 'hide' })}
          </span>
        ))}
        <div className={slotsClass}>
          {points.map((point, index) => {
            const words = [
              point.label,
              ...series.flatMap(line => {
                const value = line.values[index];
                return value === null || value === undefined
                  ? []
                  : [`${line.label}: ${formatAmount(value)}`];
              }),
            ];
            return (
              <ChartSlot
                key={point.id}
                label={words.join(', ')}
                tip={tipFor(words.join('\n'))}
                onPress={onSelect && (() => onSelect(point.id))}
              >
                {lines.map(line => {
                  const value = line.points[index];
                  return (
                    value && (
                      <Fragment key={line.id}>
                        <span
                          className={dotClass}
                          data-hue={line.hue}
                          style={{
                            bottom: `${100 - y(value.top)}%`,
                            background: shadeColor(line.shade),
                          }}
                        />
                        {areValuesShown && line.look !== 'quiet' && (
                          <ChartValue
                            height={(value.top - low) / range}
                            text={formatAmount(value.top - value.bottom, {
                              fraction: 'hide',
                            })}
                          />
                        )}
                      </Fragment>
                    )
                  );
                })}
              </ChartSlot>
            );
          })}
        </div>
      </div>
      <ChartAxis
        start={scaleWidth}
        labels={points.map((point, index) => ({
          ...point,
          isCurrent: index === expectedIndex - 1,
        }))}
      />
      {tip}
    </figure>
  );
}
