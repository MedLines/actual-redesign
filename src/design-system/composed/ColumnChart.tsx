import { css } from '@emotion/css';

import {
  fillClassFor,
  plotHeights,
  type ChartHeight,
} from '../internal/chartHeight';
import { ChartMark } from '../internal/ChartMark';
import {
  ChartReference,
  referenceSide,
  type ChartReferenceValue,
} from '../internal/ChartReference';
import { extentOf, valueRoom } from '../internal/chartScale';
import { ChartSlot } from '../internal/ChartSlot';
import { ChartValue } from '../internal/ChartValue';
import { useChartTip } from '../internal/useChartTip';
import { useFormat } from '../primitives/FormatProvider';
import { media, theme, type Hue } from '../theme';

const { color, space, text, weight } = theme;

export type ColumnChartColumn = {
  id: string;
  /** What it is in full, `December 26`. */
  label: string;
  /** Under the column. Leave most of them out when there are many. */
  axisLabel?: string;
  /** Whole cents. */
  value: number;
  /** Above the column, for the few that say something. */
  valueLabel?: string;
  /** In place of the label and the value, what it says when you point at it. */
  tip?: string;
  /** `due` is a bill to come, as ticks. `back` is money that came back, as an outline. */
  kind?: 'solid' | 'due' | 'back';
  /** Beside the one the card is about, such as the months before. */
  isDimmed?: boolean;
  /** Still to come. Drawn paler. */
  isExpected?: boolean;
  /** Now, such as today. Its label is darker. */
  isCurrent?: boolean;
};

type ColumnChartProps = {
  /** What the chart shows, in one sentence, for screen readers. */
  label: string;
  columns: readonly ColumnChartColumn[];
  hue?: Hue;
  /** For what is below zero. `amber` where that is normal, as on a loan. */
  belowHue?: Hue;
  height?: 'small' | 'compact' | ChartHeight;
  /** For values that are not money, `63 days`. */
  formatValue?: (value: number) => string;
  /** The value at the top, so one very high column does not make the others tiny. Without it the highest one reaches the top. */
  scale?: number;
  /** Writes every value at its column, where it fits. */
  areValuesShown?: boolean;
  /** A line across, to compare with. */
  reference?: ChartReferenceValue;
  /** Opens what a column is made of. */
  onSelect?: (id: string) => void;
};

const heights = {
  ...plotHeights,
  small: '64px',
  compact: '92px',
  medium: '132px',
  large: '220px',
};
const plotClass = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'stretch',
  gap: space[4],
  [media.phone]: { gap: space[2] },
  // The line everything stands on.
  backgroundImage: `linear-gradient(${color.line}, ${color.line})`,
  backgroundRepeat: 'no-repeat',
  backgroundSize: '100% 1px',
});
// For the words on a line that stands at the top.
const referenceRoomClass = css({ marginTop: space[20] });
const besideClass = css({ marginLeft: referenceSide });
const valueLabelClass = css({
  position: 'absolute',
  left: '50%',
  fontSize: text.small,
  fontWeight: weight.medium,
  lineHeight: space[20],
  transform: 'translateX(-50%)',
  whiteSpace: 'nowrap',
  // Stands over its neighbours and over the line to compare with.
  zIndex: 2,
  borderRadius: theme.corner.check,
  background: color.card,
});
const labelAtStartClass = css({ left: 0, transform: 'none' });
const labelAtEndClass = css({ right: 0, left: 'auto', transform: 'none' });
const edgeAxisClass = css({
  '& > :first-child': { justifyContent: 'flex-start' },
  '& > :last-child': { justifyContent: 'flex-end' },
});
const axisClass = css({
  position: 'relative',
  display: 'flex',
  height: space[24],
  gap: space[4],
  [media.phone]: { gap: space[2] },
  color: color.inkSoft,
  fontSize: text.small,
  '& > span': {
    display: 'flex',
    flex: '1 1 0',
    justifyContent: 'center',
    minWidth: 0,
    paddingTop: space[4],
    whiteSpace: 'nowrap',
  },
});
const currentClass = css({ color: color.ink, fontWeight: weight.medium });

/** One value for each day or month, standing on a line: a balance, the age of money. */
export function ColumnChart({
  label,
  columns,
  hue = 'sky',
  belowHue = 'red',
  height = 'medium',
  formatValue,
  scale = Infinity,
  areValuesShown = false,
  reference,
  onSelect,
}: ColumnChartProps) {
  const { formatAmount } = useFormat();
  const { tipFor, tip } = useChartTip();
  const extent = extentOf(
    [...columns.map(column => column.value), reference?.value ?? 0].map(value =>
      Math.min(value, scale),
    ),
  );
  const hasLabels =
    areValuesShown || columns.some(column => column.valueLabel !== undefined);
  const range = extent.range / (hasLabels ? valueRoom : 1);
  const floor = -extent.low / range;
  const referenceHeight =
    reference && floor + Math.min(reference.value, scale) / range;
  const isReferenceOnTop =
    reference?.look !== 'dotted' && (referenceHeight ?? 0) > 0.85;
  const besideStyle = reference?.look === 'dotted' ? besideClass : '';
  // Narrow columns at the edges have no room on both sides for an amount.
  const edgeOf = (index: number) => {
    if (columns.length < 8) return '';
    const edge = columns.length < 15 ? 1 : 2;
    if (index < edge) return labelAtStartClass;
    return index >= columns.length - edge ? labelAtEndClass : '';
  };
  const lengthOf = (column: ColumnChartColumn | undefined) =>
    !column || column.value === 0
      ? 0
      : Math.max(0.02, Math.min(Math.abs(column.value), scale) / range);
  /** Over its column, or over a neighbour that is a little higher and would lie behind the words. */
  const labelHeightOf = (index: number) => {
    const own = lengthOf(columns[index]);
    const beside = [columns[index - 1], columns[index + 1]].map(lengthOf);
    return floor + Math.max(own, ...beside.filter(it => it - own < 0.12));
  };
  return (
    <figure role="group" aria-label={label} className={fillClassFor(height)}>
      <div
        className={`${plotClass} ${besideStyle} ${isReferenceOnTop ? referenceRoomClass : ''}`}
        style={{
          height: heights[height],
          backgroundPositionY: `${(1 - floor) * 100}%`,
        }}
      >
        {columns.map((column, index) => {
          const words =
            column.tip ??
            `${column.label}: ${(formatValue ?? formatAmount)(column.value)}`;
          const isUp = column.value >= 0;
          const length = lengthOf(column);
          return (
            <ChartSlot
              key={column.id}
              label={words}
              tip={tipFor(words)}
              onPress={onSelect && (() => onSelect(column.id))}
            >
              <ChartMark
                hue={isUp ? hue : belowHue}
                length={length}
                kind={column.kind}
                isDimmed={column.isDimmed}
                direction={isUp ? 'up' : 'down'}
                isExpected={column.isExpected}
                position={{
                  position: 'absolute',
                  insetInline: 0,
                  maxWidth: '20px',
                  marginInline: 'auto',
                  ...(isUp
                    ? { bottom: `${floor * 100}%` }
                    : { top: `${(1 - floor) * 100}%` }),
                }}
              />
              {areValuesShown && column.valueLabel === undefined && (
                <ChartValue
                  height={isUp ? floor + length : floor}
                  text={
                    formatValue?.(column.value) ??
                    formatAmount(column.value, { fraction: 'hide' })
                  }
                />
              )}
              {column.valueLabel !== undefined && (
                <span
                  className={`${valueLabelClass} ${edgeOf(index)}`}
                  style={{ bottom: `${labelHeightOf(index) * 100}%` }}
                >
                  {column.valueLabel}
                </span>
              )}
            </ChartSlot>
          );
        })}
        {reference && referenceHeight !== undefined && (
          <ChartReference reference={reference} height={referenceHeight} />
        )}
      </div>
      {columns.some(column => column.axisLabel) && (
        <div
          className={`${axisClass} ${besideStyle} ${columns.every(column => column.axisLabel) ? '' : edgeAxisClass}`}
          aria-hidden
        >
          {columns.map(column => (
            <span
              key={column.id}
              className={column.isCurrent ? currentClass : undefined}
            >
              {column.axisLabel}
            </span>
          ))}
        </div>
      )}
      {tip}
    </figure>
  );
}
