import { useState } from 'react';
import {
  Calendar as AriaCalendar,
  Button,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
} from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';
import {
  getLocalTimeZone,
  parseDate,
  today,
  type CalendarDate,
} from '@internationalized/date';

import { MonthGrid } from '../internal/MonthGrid';
import { motion } from '../motion';
import { media, theme } from '../theme';

import { useFormat } from './FormatProvider';
import { Icon } from './Icon';

import { formatMonth, monthOf, yearOf } from '@/lib/months';

const { color, corner, space, text, weight } = theme;

type CalendarProps = {
  label: string;
  /** `2026-12-26` */
  value: string | null;
  min?: string;
  max?: string;
  autoFocus?: boolean;
  onChange: (day: string) => void;
};

const calendarClass = css({
  width: '304px',
  padding: space[8],
  overflow: 'hidden',
  [media.phone]: { width: 'min(324px, calc(100vw - 24px))' },
});
const headerClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[4],
  height: '36px',
  marginBottom: space[4],
  [media.phone]: { height: '44px' },
});
const headerButtonClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[4],
  minWidth: '36px',
  height: '100%',
  padding: `0 ${space[8]}`,
  justifyContent: 'center',
  borderRadius: corner.full,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  '&[data-hovered]': { background: color.popoverHover },
  '&[data-disabled]': { opacity: 0.5, cursor: 'default' },
});
const titleClass = css({
  marginRight: 'auto',
  fontWeight: weight.medium,
  '& svg': motion.move,
  '&[aria-expanded="true"] svg': { transform: 'rotate(180deg)' },
});
const todayClass = css({ fontSize: text.small });
const gridClass = css({
  width: '100%',
  borderCollapse: 'collapse',
  '& th': {
    height: '24px',
    padding: 0,
    fontSize: text.small,
    fontWeight: weight.regular,
    opacity: 0.68,
  },
  '& td': { padding: 0 },
});
// Room for six weeks, so the panel keeps its height from month to month.
const gridRoomClass = css({
  minHeight: '240px',
  [media.phone]: { minHeight: '288px' },
});
const nowClass = css({
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: '4px',
    width: '4px',
    height: '4px',
    borderRadius: corner.full,
    background: 'currentColor',
  },
});
const dayClass = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  width: '36px',
  height: '36px',
  margin: '0 auto',
  borderRadius: corner.full,
  fontVariantNumeric: 'tabular-nums',
  cursor: 'pointer',
  '&[data-hovered]': { background: color.popoverHover },
  '&[data-outside-month]': { opacity: 0.5 },
  '&[data-disabled]': { opacity: 0.3, cursor: 'default' },
  '&[data-selected]': {
    background: color.onPopover,
    color: color.popover,
    fontWeight: weight.medium,
    opacity: 1,
  },
  '&[data-focus-visible]': { outline: '2px solid currentColor' },
  [media.phone]: { width: '44px', height: '44px' },
});

const weekdays = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

/** A month of days to pick one from, with a step to the months of the year. `DateField` opens it. */
export function Calendar({
  label,
  value,
  min,
  max,
  autoFocus,
  onChange,
}: CalendarProps) {
  const { t } = useTranslation();
  const { firstDayOfWeek, today: day } = useFormat();
  const now = day ? parseDate(day) : today(getLocalTimeZone());
  const [shown, setShown] = useState<CalendarDate>(
    value === null ? now : parseDate(value),
  );
  const [picksMonth, setPicksMonth] = useState(false);
  const month = monthOf(shown.toString());
  const step = picksMonth ? { years: 1 } : { months: 1 };

  return (
    <AriaCalendar
      className={calendarClass}
      aria-label={label}
      value={value === null ? null : parseDate(value)}
      minValue={min === undefined ? undefined : parseDate(min)}
      maxValue={max === undefined ? undefined : parseDate(max)}
      focusedValue={shown}
      onFocusChange={setShown}
      firstDayOfWeek={weekdays[firstDayOfWeek]}
      autoFocus={autoFocus}
      onChange={day => onChange(day.toString())}
    >
      <header className={headerClass}>
        <Button
          slot={null}
          className={`${headerButtonClass} ${titleClass}`}
          aria-expanded={picksMonth}
          onPress={() => setPicksMonth(!picksMonth)}
        >
          {picksMonth ? yearOf(month) : formatMonth(month, 'MMMM yyyy')}
          <Icon name="chevron-down" size={14} />
        </Button>
        <Button
          slot={null}
          className={`${headerButtonClass} ${todayClass}`}
          onPress={() => {
            setShown(now);
            setPicksMonth(false);
          }}
        >
          {t('Today')}
        </Button>
        <Button
          slot={null}
          className={headerButtonClass}
          aria-label={picksMonth ? t('Previous year') : t('Previous month')}
          onPress={() => setShown(shown.subtract(step))}
        >
          <Icon name="chevron-left" size={18} />
        </Button>
        <Button
          slot={null}
          className={headerButtonClass}
          aria-label={picksMonth ? t('Next year') : t('Next month')}
          onPress={() => setShown(shown.add(step))}
        >
          <Icon name="chevron-right" size={18} />
        </Button>
      </header>
      {picksMonth ? (
        <MonthGrid
          year={yearOf(month)}
          value={month}
          onChange={next => {
            setShown(parseDate(`${next}-01`));
            setPicksMonth(false);
          }}
        />
      ) : (
        <div className={gridRoomClass}>
          <CalendarGrid className={gridClass} weekdayStyle="short">
            <CalendarGridHeader>
              {day => (
                <CalendarHeaderCell>{day.slice(0, 2)}</CalendarHeaderCell>
              )}
            </CalendarGridHeader>
            <CalendarGridBody>
              {date => (
                <CalendarCell
                  className={`${dayClass} ${date.compare(now) === 0 ? nowClass : ''}`}
                  date={date}
                />
              )}
            </CalendarGridBody>
          </CalendarGrid>
        </div>
      )}
    </AriaCalendar>
  );
}
