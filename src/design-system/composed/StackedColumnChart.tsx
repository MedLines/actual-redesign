import { css } from '@emotion/css';

import { ChartAxis } from '../internal/ChartAxis';
import {
  fillClassFor,
  plotHeights,
  type ChartHeight,
} from '../internal/chartHeight';
import { ChartMark } from '../internal/ChartMark';
import { extentOf, valueRoom } from '../internal/chartScale';
import { ChartSlot } from '../internal/ChartSlot';
import { ChartValue } from '../internal/ChartValue';
import { areColumnsJoined } from '../internal/columnGap';
import type { HueShade } from '../internal/hueShade';
import { useChartTip } from '../internal/useChartTip';
import { useFormat } from '../primitives/FormatProvider';
import { theme, type Hue } from '../theme';

const { color } = theme;

type StackedColumnChartProps = {
  label: string;
  columns: readonly {
    id: string;
    label: string;
    axisLabel?: string;
    isExpected?: boolean;
    isCurrent?: boolean;
  }[];
  /** From the bottom up. Each has one value for every column, in whole cents. What is below zero, such as a debt, hangs under the line. */
  series: readonly {
    id: string;
    label: string;
    hue: Hue;
    /** To tell it from others of the same hue. Give the `ChartLegend` the same one. */
    shade?: HueShade;
    values: readonly number[];
  }[];
  /** Writes the total above every column, where it fits. */
  areValuesShown?: boolean;
  height?: ChartHeight;
  onSelect?: (id: string) => void;
};

const plotClass = css({
  display: 'flex',
  // The line everything stands on.
  backgroundImage: `linear-gradient(${color.line}, ${color.line})`,
  backgroundRepeat: 'no-repeat',
  backgroundSize: '100% 1px',
});
const stackClass = css({
  position: 'absolute',
  inset: '0 14%',
  display: 'flex',
  flexDirection: 'column-reverse',
  gap: '1px',
  maxWidth: '44px',
  marginInline: 'auto',
  '& > span': { flex: 'none' },
});
const joinedClass = css({ '&&': { insetInline: 0 } });
const downClass = css({ '&&': { flexDirection: 'column' } });
/** The parts of a whole for each month or week, on top of each other. */
export function StackedColumnChart({
  label,
  columns,
  series,
  areValuesShown = false,
  height = 'medium',
  onSelect,
}: StackedColumnChartProps) {
  const { formatAmount } = useFormat();
  const { tipFor, tip } = useChartTip();
  const totals = columns.map((_, index) =>
    series.reduce((sum, part) => sum + (part.values[index] ?? 0), 0),
  );
  const sumsOf = (isUp: boolean) =>
    columns.map((_, index) =>
      series
        .map(part => part.values[index] ?? 0)
        .filter(value => value > 0 === isUp)
        .reduce((sum, value) => sum + value, 0),
    );
  const above = sumsOf(true);
  const extent = extentOf([...above, ...sumsOf(false)]);
  const isJoined = areColumnsJoined(columns.length);
  const { low } = extent;
  const range = extent.range / (areValuesShown ? valueRoom : 1);
  const floor = (-low / range) * 100;
  return (
    <figure role="group" aria-label={label} className={fillClassFor(height)}>
      <div
        className={plotClass}
        style={{
          height: plotHeights[height],
          backgroundPositionY: `${100 - floor}%`,
        }}
      >
        {columns.map((column, index) => {
          const words = [
            `${column.label}: ${formatAmount(totals[index] ?? 0)}`,
            ...[...series].reverse().flatMap(part => {
              const value = part.values[index] ?? 0;
              return value === 0
                ? []
                : [`${part.label}: ${formatAmount(value)}`];
            }),
          ];
          return (
            <ChartSlot
              key={column.id}
              label={words.join(', ')}
              tip={tipFor(words.join('\n'))}
              onPress={onSelect && (() => onSelect(column.id))}
            >
              {[
                { direction: 'up' as const, end: { bottom: `${floor}%` } },
                { direction: 'down' as const, end: { top: `${100 - floor}%` } },
              ].map(({ direction, end }) => {
                const isUp = direction === 'up';
                const whole = isUp ? range + low : low;
                return (
                  <span
                    key={direction}
                    className={`${stackClass} ${isUp ? '' : downClass} ${isJoined ? joinedClass : ''}`}
                    style={end}
                  >
                    {series.map(part => {
                      const value = part.values[index] ?? 0;
                      return (
                        value !== 0 &&
                        value > 0 === isUp && (
                          <ChartMark
                            key={part.id}
                            hue={part.hue}
                            shade={part.shade}
                            length={value / whole}
                            direction={direction}
                            isExpected={column.isExpected}
                            isFlat
                            position={
                              isJoined ? { borderRadius: 0 } : undefined
                            }
                          />
                        )
                      );
                    })}
                  </span>
                );
              })}
              {areValuesShown && (
                <ChartValue
                  height={floor / 100 + (above[index] ?? 0) / range}
                  parts={
                    series.filter(part => (part.values[index] ?? 0) > 0).length
                  }
                  text={formatAmount(totals[index] ?? 0, { fraction: 'hide' })}
                />
              )}
            </ChartSlot>
          );
        })}
      </div>
      <ChartAxis labels={columns} />
      {tip}
    </figure>
  );
}
