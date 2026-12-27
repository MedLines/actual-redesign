import { css } from '@emotion/css';

import { ChartAxis } from '../internal/ChartAxis';
import { ChartMark } from '../internal/ChartMark';
import { ChartSlot } from '../internal/ChartSlot';
import {
  areColumnsJoined,
  columnGap,
  columnGapStyle,
} from '../internal/columnGap';
import { useChartTip } from '../internal/useChartTip';
import { Amount } from '../primitives/Amount';
import { useFormat } from '../primitives/FormatProvider';
import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { theme, type Hue } from '../theme';

const { color, space } = theme;

export type ColumnLane = {
  id: string;
  label: string;
  hue: Hue;
  /** Whole cents, one for each column. */
  values: readonly number[];
  total: number;
};

type ColumnLanesProps = {
  label: string;
  items: readonly ColumnLane[];
  columns: readonly {
    id: string;
    /** `December 2026` */
    label: string;
    /** `D` */
    axisLabel?: string;
    isCurrent?: boolean;
  }[];
  /** Opens a whole lane from its name or total, or one column of it. */
  onSelect?: (itemId: string, columnId?: string) => void;
};

const gridClass = css({
  display: 'grid',
  flex: 1,
  gridTemplateColumns: 'minmax(80px, 1fr) minmax(0, 1.5fr) auto',
  gridAutoRows: 'minmax(40px, 1fr)',
  columnGap: space[12],
});
const laneClass = css({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: '1 / -1',
  alignItems: 'end',
  '& > :last-child': { justifySelf: 'end' },
});
const plotClass = css({
  display: 'flex',
  ...columnGap,
  height: 'calc(100% - 8px)',
  borderBottom: `1px solid ${color.line}`,
});
const axisClass = css({
  gridColumn: 2,
  '&&': { justifySelf: 'stretch' },
  alignSelf: 'start',
  minWidth: 0,
});
const markPosition = {
  position: 'absolute',
  bottom: 0,
  insetInline: '10%',
} as const;

const joinedPosition = { ...markPosition, insetInline: 0, borderRadius: 0 };

/** A row of small columns for each category, each on its own scale, to see how several of them change. To compare their amounts use `BarList`. */
export function ColumnLanes({
  label,
  items,
  columns,
  onSelect,
}: ColumnLanesProps) {
  const { formatAmount } = useFormat();
  const { tipFor, tip } = useChartTip();
  return (
    <figure role="group" aria-label={label} className={gridClass}>
      {items.map(item => {
        const name = (
          <Text tone="mid" wrap="truncate">
            {item.label}
          </Text>
        );
        const highest = Math.max(1, ...item.values);
        const total = <Amount value={item.total} fraction="hide" />;
        return (
          <div key={item.id} className={laneClass}>
            {onSelect ? (
              <PlainButton onPress={() => onSelect(item.id)}>
                {name}
              </PlainButton>
            ) : (
              name
            )}
            <div className={plotClass} style={columnGapStyle(columns.length)}>
              {columns.map((column, index) => {
                const value = item.values[index] ?? 0;
                const words = `${item.label}, ${column.label}: ${formatAmount(value)}`;
                return (
                  <ChartSlot
                    key={column.id}
                    label={words}
                    tip={tipFor(words)}
                    onPress={onSelect && (() => onSelect(item.id, column.id))}
                  >
                    <ChartMark
                      hue={item.hue}
                      length={Math.max(0, value) / highest}
                      direction="up"
                      position={
                        areColumnsJoined(columns.length)
                          ? joinedPosition
                          : markPosition
                      }
                    />
                  </ChartSlot>
                );
              })}
            </div>
            {onSelect ? (
              <PlainButton
                label={`${item.label}: ${formatAmount(item.total)}`}
                onPress={() => onSelect(item.id)}
              >
                {total}
              </PlainButton>
            ) : (
              total
            )}
          </div>
        );
      })}
      <div className={laneClass} aria-hidden>
        <div className={axisClass}>
          <ChartAxis labels={columns} hasGaps />
        </div>
      </div>
      {tip}
    </figure>
  );
}
