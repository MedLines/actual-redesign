import { Button } from 'react-aria-components';

import { css } from '@emotion/css';

import { media, theme } from '../theme';

import { addMonths, formatMonth, isMonth } from '@/lib/months';

type MonthGridProps = {
  /** The year it shows, `2026`. */
  year: string;
  /** `2026-12` */
  value: string | null;
  min?: string;
  max?: string;
  onChange: (month: string) => void;
};

const gridClass = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: theme.space[8],
  height: '240px',
  [media.phone]: { height: '288px' },
});
const monthClass = css({
  display: 'grid',
  placeItems: 'center',
  borderRadius: theme.corner.full,
  fontSize: theme.text.body,
  cursor: 'pointer',
  '&[data-hovered]': { background: theme.color.popoverHover },
  '&[data-disabled]': { opacity: 0.3, cursor: 'default' },
  '&[aria-pressed="true"]': {
    background: theme.color.onPopover,
    color: theme.color.popover,
    fontWeight: theme.weight.medium,
  },
});

/** The twelve months of a year, to jump to one. */
export function MonthGrid({ year, value, min, max, onChange }: MonthGridProps) {
  const january = `${year}-01`;
  if (!isMonth(january)) return null;
  return (
    <div className={gridClass}>
      {Array.from({ length: 12 }, (_, index) => {
        const month = addMonths(january, index);
        return (
          <Button
            key={month}
            className={monthClass}
            aria-label={formatMonth(month, 'MMMM yyyy')}
            aria-pressed={month === value}
            isDisabled={
              (min !== undefined && month < min) ||
              (max !== undefined && month > max)
            }
            onPress={() => onChange(month)}
          >
            {formatMonth(month, 'MMM')}
          </Button>
        );
      })}
    </div>
  );
}
