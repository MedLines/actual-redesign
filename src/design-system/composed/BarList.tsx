import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { BarRow } from '../internal/BarRow';
import { ComparedBars, type ComparedLegend } from '../internal/ComparedBars';
import { useChartTip } from '../internal/useChartTip';
import { Amount } from '../primitives/Amount';
import { CategoryBar } from '../primitives/CategoryBar';
import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { media, theme, type Hue } from '../theme';

const { color, space, text, weight } = theme;

export type BarListItem = {
  id: string;
  label: string;
  hue: Hue;
  /** Whole cents. Its size sets the length of the bar. One far above the rest is cut short, so the others can be compared. */
  value: number;
  /** The whole it is a part of, such as what was budgeted. Without it, `progress` compares the amounts. */
  of?: number;
  /** The sum of the others. It does not set the scale. */
  isTotal?: boolean;
  /** Another value to compare with, such as last month. */
  marker?: number;
  /** In `compare`, at the end: how much it changed. */
  end?: string;
  /** In `progress`, a category under its group. */
  isPart?: boolean;
  /** More to say when you point at it. */
  tip?: string;
};

type BarListProps = {
  label: string;
  items: readonly BarListItem[];
  /** `list` compares amounts, `progress` shows how much of each whole is used, `compare` puts the other value under each bar in a narrow card. */
  kind?: 'list' | 'progress' | 'compare';
  /** What the two bars of `compare` are, and what stands at the end. */
  legend?: ComparedLegend;
  /** `fill` spreads the rows over a stretched `Card`. `progress` and `compare` always do. */
  height?: 'auto' | 'fill';
  /** Rows closer together, for a small card at the side. */
  isDense?: boolean;
  /** A dotted line through every bar: how much of the month is over. */
  today?: { share: number; label: string };
  /** In front of `$2,805`, the word for "of". */
  ofLabel?: (amount: ReactNode) => ReactNode;
  /** Above the first marker, what the markers are. */
  markerLabel?: string;
  onSelect?: (id: string) => void;
};

const listClass = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'fit-content(40%) minmax(24px, 1fr) fit-content(45%)',
  columnGap: space[12],
});
const wrapClass = css({ display: 'grid', containerType: 'inline-size' });
// Fills the card it stands on, so the line for today has room.
const progressClass = css({ marginTop: space[8] });
const fillClass = css({ flex: 1 });
const denseClass = css({
  '--row-height': '25px',
  [media.phone]: { '--row-height': space[32] },
});
const barClass = css({ position: 'relative', minWidth: 0 });
// Ends at the marker, so a long word stays over the bars.
const markerLabelClass = css({
  position: 'absolute',
  bottom: '100%',
  color: color.inkSoft,
  fontSize: text.small,
  lineHeight: space[16],
  whiteSpace: 'nowrap',
});
const markedClass = css({ '&&': { marginTop: space[12] } });
const partClass = css({ paddingLeft: space[16] });
const nameClass = css({ display: 'flex', minWidth: 0 });
const amountClass = css({
  textAlign: 'right',
  whiteSpace: 'nowrap',
});
const todayRowClass = css({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: '1 / -1',
  height: space[20],
});
const todayClass = css({
  position: 'relative',
  gridColumn: 2,
});
const todayLineClass = css({
  position: 'absolute',
  bottom: space[20],
  height: '1000px',
  borderLeft: `1px dotted ${color.ink}`,
});
const clipClass = css({ overflow: 'clip', overflowClipMargin: space[4] });
const todayLabelClass = css({
  position: 'absolute',
  fontSize: text.small,
  fontWeight: weight.medium,
  transform: 'translateX(-50%)',
  whiteSpace: 'nowrap',
});

/** Names with a bar and an amount, to compare them. For a value over time use `ColumnChart`. */
export function BarList({
  label,
  items,
  kind = 'list',
  legend,
  height = 'auto',
  isDense = false,
  today,
  ofLabel,
  markerLabel,
  onSelect,
}: BarListProps) {
  const { tipFor, tip } = useChartTip();
  const highest = Math.max(
    1,
    ...items
      .filter(item => !item.isTotal)
      .map(item => Math.max(Math.abs(item.value), item.marker ?? 0)),
  );
  const marked = items.find(item => item.marker !== undefined);
  const shareOf = (item: BarListItem) =>
    kind === 'progress' && item.of !== undefined
      ? item.value / (item.of || 1)
      : Math.abs(item.value) / highest;
  if (kind === 'compare') {
    return (
      <ComparedBars
        label={label}
        items={items}
        highest={highest}
        legend={legend}
        onSelect={onSelect}
      />
    );
  }
  const isFilled = kind === 'progress' || height === 'fill';
  return (
    <div className={`${wrapClass} ${isFilled ? fillClass : ''}`}>
      <ul
        aria-label={label}
        className={`${listClass} ${clipClass} ${kind === 'progress' ? progressClass : ''} ${isDense ? denseClass : ''} ${markerLabel ? markedClass : ''}`}
        style={{
          // A month that is over keeps the room of the word for today, so its rows stand where they did.
          gridTemplateRows: `repeat(${items.length}, minmax(var(--row-height, 32px), 1fr)) ${today || kind === 'progress' ? '20px' : ''}`,
        }}
      >
        {items.map((item, index) => {
          const isSmall = kind === 'progress';
          const size = isSmall ? 'small' : 'body';
          const isOver = item.of !== undefined && item.value > item.of;
          const name = (
            <Text tone="mid" size={size} wrap="truncate">
              {item.label}
            </Text>
          );
          return (
            <BarRow
              key={item.id}
              place={index}
              {...(item.tip === undefined ? {} : tipFor(item.tip))}
            >
              <span className={`${nameClass} ${item.isPart ? partClass : ''}`}>
                {onSelect ? (
                  <PlainButton onPress={() => onSelect(item.id)}>
                    {name}
                  </PlainButton>
                ) : (
                  name
                )}
              </span>
              <span className={barClass}>
                {markerLabel !== undefined && item === marked && (
                  <span
                    className={markerLabelClass}
                    style={{
                      right: `${(1 - (item.marker ?? 0) / highest) * 100}%`,
                    }}
                  >
                    {markerLabel}
                  </span>
                )}
                <CategoryBar
                  hue={isOver ? 'red' : item.hue}
                  share={shareOf(item)}
                  rest={isSmall && item.of !== undefined ? 'ticks' : 'none'}
                  marker={
                    item.marker === undefined
                      ? undefined
                      : item.marker / highest
                  }
                />
              </span>
              <span className={amountClass} data-side="end">
                <Amount value={item.value} size={size} fraction="hide" />
                {item.of !== undefined && ofLabel && (
                  <Text tone="soft" size={size}>
                    {' '}
                    {ofLabel(
                      <Amount
                        key="of"
                        value={item.of}
                        size={size}
                        fraction="hide"
                        weight="regular"
                      />,
                    )}
                  </Text>
                )}
              </span>
            </BarRow>
          );
        })}
        {today && (
          <li className={todayRowClass}>
            <span className={todayClass}>
              <span
                className={todayLineClass}
                style={{ left: `${today.share * 100}%` }}
              />
              <span
                className={todayLabelClass}
                style={{ left: `${today.share * 100}%` }}
              >
                {today.label}
              </span>
            </span>
          </li>
        )}
        {tip}
      </ul>
    </div>
  );
}
