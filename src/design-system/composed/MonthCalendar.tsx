import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { fillClassFor, plotHeights } from '../internal/chartHeight';
import { ChartMark } from '../internal/ChartMark';
import { ChartSlot } from '../internal/ChartSlot';
import { useChartTip } from '../internal/useChartTip';
import { Amount } from '../primitives/Amount';
import { useFormat } from '../primitives/FormatProvider';
import { theme } from '../theme';

import { addDays, daysBetween, formatDay, weekStart } from '@/lib/dates';
import { daysInMonth, monthsBetween, monthStart } from '@/lib/months';

const { color, corner, space, text, weight } = theme;

export type CalendarDay = {
  /** `2026-12-26` */
  day: string;
  /** Money in and out, in whole cents above zero. Drawn as two bars. */
  income?: number;
  expenses?: number;
  /** In place of the bars: the pictures of what is due. */
  content?: ReactNode;
  /** More to say when you point at it. */
  note?: string;
};

type MonthCalendarProps = {
  label: string;
  /** `2026-12` */
  month: string;
  days: readonly CalendarDay[];
  /** Gets a dark ring. */
  today?: string;
  /** `square` for bars, `tall` for pictures. */
  shape?: 'square' | 'tall';
  /** In place of the shape, the weeks share the height of a page or of a stretched `Card`. */
  height?: 'page' | 'fill';
  /** Writes the amounts in the days, where a day is wide enough. */
  areAmountsShown?: boolean;
  onSelect?: (day: string) => void;
};

const gridClass = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
  gap: space[4],
});
const weeksClass = css({
  display: 'flex',
  flexDirection: 'column',
  gap: space[4],
});
const sharedClass = css({ flex: 1, gridAutoRows: 'minmax(0, 1fr)' });
/** Six weeks of days high enough for a number with bars under it. */
const LEAST_HEIGHT = 240;

const weekdayClass = css({
  color: color.inkFaint,
  fontSize: text.small,
  fontWeight: weight.medium,
  lineHeight: '18px',
  textAlign: 'center',
});
const dayClass = css({
  position: 'relative',
  borderRadius: corner.day,
  background: color.day,
  overflow: 'hidden',
  containerType: 'inline-size',
});
const shapes = {
  square: css({ aspectRatio: '1' }),
  tall: css({ height: '92px' }),
};
const todayClass = css({ boxShadow: `inset 0 0 0 1.5px ${color.ink}` });
const numberClass = css({
  position: 'absolute',
  top: '3px',
  left: '6px',
  color: color.inkSoft,
  fontSize: text.small,
  lineHeight: space[16],
});
const todayNumberClass = css({
  '&&': { color: color.ink, fontWeight: weight.medium },
});
const barsClass = css({
  position: 'absolute',
  right: '4px',
  bottom: '4px',
  display: 'flex',
  alignItems: 'flex-end',
  gap: space[2],
  width: 'min(38%, 16px)',
  height: 'calc(100% - 11px)',
  '& > span': { flex: 1 },
  // In a narrow day they stay below the number.
  '@container (max-width: 34px)': { height: 'calc(100% - 20px)' },
});
const amountsClass = css({
  position: 'absolute',
  bottom: '4px',
  left: '6px',
  display: 'grid',
  fontSize: text.small,
  lineHeight: space[16],
  '@container (max-width: 79px)': { display: 'none' },
});
const contentClass = css({
  position: 'absolute',
  right: '4px',
  bottom: '4px',
  display: 'flex',
  alignItems: 'center',
  gap: space[2],
  fontSize: text.small,
});

/** A month as a calendar, with what came in and went out each day, or what is due. To pick a date use `DateField`. */
export function MonthCalendar({
  label,
  month,
  days,
  today,
  shape = 'square',
  height,
  areAmountsShown = false,
  onSelect,
}: MonthCalendarProps) {
  const { firstDayOfWeek, formatAmount } = useFormat();
  const { tipFor, tip } = useChartTip();
  const first = monthStart(month);
  const start = weekStart(first, firstDayOfWeek);
  const byDay = new Map(days.map(day => [day.day, day]));
  // The scale comes from an ordinary day. The rent and the salary fill theirs, so the other days can still be compared.
  const spent = days
    .map(day => day.expenses || (day.income ?? 0))
    .filter(value => value > 0)
    .sort((a, b) => a - b);
  const top = (spent[Math.floor(spent.length / 2)] ?? 1) * 2.6;
  const length = (value = 0) =>
    value > 0 ? Math.max(0.08, Math.min(1, value / top)) : 0;

  return (
    <figure
      role="group"
      aria-label={label}
      className={fillClassFor(height)}
      style={{ minHeight: height === 'fill' ? LEAST_HEIGHT : undefined }}
    >
      <div
        className={weeksClass}
        style={{ height: height && plotHeights[height] }}
      >
        <div className={gridClass}>
          {Array.from({ length: 7 }, (_, index) => {
            const weekday = addDays(start, index);
            return (
              <span key={weekday} className={weekdayClass} aria-hidden>
                {formatDay(weekday, 'EEEEE')}
              </span>
            );
          })}
        </div>
        <div
          key={month}
          className={`${gridClass} ${height ? sharedClass : ''}`}
          data-moves="place"
          data-order={monthsBetween('2000-01', month)}
        >
          {Array.from({ length: daysInMonth(month) }, (_, index) => {
            const date = addDays(first, index);
            const day = byDay.get(date);
            const isToday = date === today;
            const words = [
              formatDay(date, 'EEEE, MMMM d'),
              day?.income ? `+${formatAmount(day.income)}` : '',
              day?.expenses ? formatAmount(-day.expenses) : '',
              day?.note ?? '',
            ]
              .filter(Boolean)
              .join('\n');
            return (
              <div
                key={date}
                className={`${dayClass} ${height ? '' : shapes[shape]} ${isToday ? todayClass : ''}`}
                style={
                  index === 0
                    ? { gridColumnStart: daysBetween(start, first) + 1 }
                    : undefined
                }
                aria-current={isToday ? 'date' : undefined}
              >
                <ChartSlot
                  label={words}
                  // The day says its date itself, and a low tip leaves the days beside it in sight.
                  tip={day ? tipFor(day.note ?? words) : {}}
                  onPress={onSelect && day && (() => onSelect(date))}
                >
                  <span
                    className={`${numberClass} ${isToday ? todayNumberClass : ''}`}
                  >
                    {index + 1}
                  </span>
                  {day?.content ? (
                    <span className={contentClass} data-tip-above>
                      {day.content}
                    </span>
                  ) : (
                    day && (
                      <>
                        {areAmountsShown && (
                          <span className={amountsClass}>
                            {!!day.income && (
                              <Amount
                                value={day.income}
                                fraction="hide"
                                size="small"
                                tone="income"
                                sign="never"
                              />
                            )}
                            {!!day.expenses && (
                              <Amount
                                value={day.expenses}
                                fraction="hide"
                                size="small"
                              />
                            )}
                          </span>
                        )}
                        <span className={barsClass}>
                          <ChartMark
                            hue="leaf"
                            length={length(day.income)}
                            direction="up"
                          />
                          <ChartMark
                            hue="amber"
                            length={length(day.expenses)}
                            direction="up"
                          />
                        </span>
                      </>
                    )
                  )}
                </ChartSlot>
              </div>
            );
          })}
        </div>
      </div>
      {tip}
    </figure>
  );
}
