import { Fragment } from 'react';

import { css } from '@emotion/css';

import {
  fillClassFor,
  plotHeights,
  type ChartHeight,
} from '../internal/chartHeight';
import { ChartHit } from '../internal/ChartHit';
import { ChartLine } from '../internal/ChartLine';
import { ChartMark } from '../internal/ChartMark';
import { extentOf } from '../internal/chartScale';
import { ChartSlot } from '../internal/ChartSlot';
import { useChartTip } from '../internal/useChartTip';
import { useFormat } from '../primitives/FormatProvider';
import { media, theme } from '../theme';

const { color, space, text, weight } = theme;

export type InOutMonth = {
  id: string;
  /** `December 2026` */
  label: string;
  /** `Dec` */
  axisLabel: string;
  /** Whole cents, above zero. */
  income: number;
  /** Whole cents, above zero. */
  expenses: number;
  /** To or from accounts off the budget. Below zero when money left. */
  transfers?: number;
  /** The balance at the end of the month, for the line. */
  balance?: number;
  isCurrent?: boolean;
};

export type InOutPart = 'income' | 'expenses' | 'transfers';

type InOutChartProps = {
  label: string;
  /** What the three colours mean, for the tips. */
  names: {
    income: string;
    expenses: string;
    transfers: string;
    balance: string;
  };
  months: readonly InOutMonth[];
  height?: ChartHeight;
  /** Opens what a bar of a month is made of. */
  onSelect?: (id: string, part: InOutPart) => void;
};

const plotClass = css({
  position: 'relative',
  display: 'flex',
  '& > span': { padding: 0 },
});
const zeroClass = css({
  position: 'absolute',
  insetInline: 0,
  height: '1px',
  background: color.line,
});
const axisClass = css({
  display: 'flex',
  height: space[24],
  color: color.inkSoft,
  fontSize: text.small,
  '& > span': {
    flex: '1 1 0',
    minWidth: 0,
    paddingTop: space[4],
    textAlign: 'center',
  },
  [media.phone]: { '& > span > span': { display: 'none' } },
});
const currentClass = css({
  '&&': { color: color.ink, fontWeight: weight.medium },
});
const markPosition = {
  position: 'absolute',
  insetInline: '14%',
  maxWidth: '28px',
  marginInline: 'auto',
} as const;

/** Money in above the line and money out below it, month by month, with the balance as a line when it is given. */
export function InOutChart({
  label,
  names,
  months,
  height = 'medium',
  onSelect,
}: InOutChartProps) {
  const { formatAmount } = useFormat();
  const { tipFor, tip } = useChartTip();
  const above = (month: InOutMonth) =>
    month.income + Math.max(0, month.transfers ?? 0);
  const below = (month: InOutMonth) =>
    month.expenses + Math.max(0, -(month.transfers ?? 0));
  const { high, range } = extentOf(
    months.flatMap(month => [above(month), -below(month)]),
  );
  const zero = high / range;
  const balances = months.map(month => month.balance);

  return (
    <figure role="group" aria-label={label} className={fillClassFor(height)}>
      <div className={plotClass} style={{ height: plotHeights[height] }}>
        <span className={zeroClass} style={{ top: `${zero * 100}%` }} />
        {months.map(month => {
          const transfers = month.transfers ?? 0;
          const lines = [
            month.label,
            `${names.income} ${formatAmount(month.income)}`,
            `${names.expenses} ${formatAmount(month.expenses)}`,
            ...(transfers === 0
              ? []
              : [`${names.transfers} ${formatAmount(transfers)}`]),
            ...(month.balance === undefined
              ? []
              : [`${names.balance} ${formatAmount(month.balance)}`]),
          ];
          const up = month.income / range;
          const down = month.expenses / range;
          const parts = [
            {
              id: 'income' as const,
              hue: 'leaf' as const,
              length: up,
              direction: 'up' as const,
              position: { bottom: `calc(${(1 - zero) * 100}% + 1px)` },
            },
            {
              id: 'expenses' as const,
              hue: 'amber' as const,
              length: down,
              direction: 'down' as const,
              position: { top: `calc(${zero * 100}% + 2px)` },
            },
            {
              id: 'transfers' as const,
              hue: 'plum' as const,
              length: Math.abs(transfers) / range,
              direction: transfers > 0 ? ('up' as const) : ('down' as const),
              position:
                transfers > 0
                  ? { bottom: `calc(${(1 - zero + up) * 100}% + 3px)` }
                  : { top: `calc(${(zero + down) * 100}% + 4px)` },
            },
          ].filter(part => part.length > 0);
          return (
            <ChartSlot
              key={month.id}
              label={lines.join(', ')}
              tip={tipFor(lines.join('\n'))}
            >
              {parts.map(({ id, position, ...mark }) => (
                <Fragment key={id}>
                  <ChartMark
                    {...mark}
                    position={{ ...markPosition, ...position }}
                  />
                  {onSelect && (
                    <ChartHit
                      label={`${month.label}, ${names[id]} ${formatAmount(month[id] ?? 0)}`}
                      position={{
                        inset: 'auto 0',
                        height: `max(12px, ${mark.length * 100}%)`,
                        ...position,
                      }}
                      onPress={() => onSelect(month.id, id)}
                    />
                  )}
                </Fragment>
              ))}
            </ChartSlot>
          );
        })}
        {balances.some(balance => balance !== undefined) && (
          <ChartLine values={balances} />
        )}
      </div>
      <div className={axisClass} aria-hidden>
        {months.map(month => (
          <span
            key={month.id}
            className={month.isCurrent ? currentClass : undefined}
          >
            {month.axisLabel.slice(0, 1)}
            <span>{month.axisLabel.slice(1)}</span>
          </span>
        ))}
      </div>
      {tip}
    </figure>
  );
}
