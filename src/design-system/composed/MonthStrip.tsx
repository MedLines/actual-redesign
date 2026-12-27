import { Fragment, useLayoutEffect, useRef, useState } from 'react';

import { css } from '@emotion/css';

import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { VisuallyHidden } from '../primitives/VisuallyHidden';
import { media, theme } from '../theme';

import { formatMonth, yearOf } from '@/lib/months';

const { color, corner, shadow, size, space, weight } = theme;

export type StripMonth = {
  /** `2026-12` */
  month: string;
  /** Something in it needs attention, for screen readers: `Overspent`. */
  alert?: string;
};

type MonthStripProps = {
  label: string;
  months: readonly StripMonth[];
  /** The month it is now. It gets a dot. */
  current?: string;
  /** The months that show. The first one is chosen, the rest stand beside it. */
  selected: readonly string[];
  onChange: (month: string) => void;
};

const stripClass = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  maxWidth: 'min(100%, 496px)',
  height: size.control,
  padding: space[4],
  overflow: 'auto hidden',
  scrollbarWidth: 'none',
  borderRadius: corner.full,
  background: color.track,
  [media.phone]: { maxWidth: '100%' },
  '&& > *': { flex: 'none' },
});
const cutClass = css({
  maskImage: 'linear-gradient(270deg, transparent, currentColor 24px)',
});
// The year of the months in sight stays at the start, and the others pass behind it.
const yearClass = css({
  position: 'sticky',
  zIndex: 1,
  left: `-${space[4]}`,
  padding: `0 ${space[8]} 0 ${space[12]}`,
  lineHeight: space[32],
  background: `linear-gradient(${color.track} 0 0), ${color.page}`,
});
const monthClass = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  minWidth: '96px',
  height: '32px',
  padding: `0 ${space[12]}`,
  borderRadius: corner.full,
  color: color.inkMid,
  fontWeight: weight.medium,
  whiteSpace: 'nowrap',
  [media.medium]: { minWidth: '64px' },
  '&:hover': { color: color.ink },
});
const besideClass = css({
  background: `color-mix(in srgb, ${color.card} 60%, transparent)`,
  color: color.ink,
});
const chosenClass = css({
  color: color.ink,
  // Of its own, so it can slide to the next month.
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    borderRadius: corner.full,
    background: color.picked,
    boxShadow: `0 0 0 1px ${color.line}, ${shadow.picked}`,
  },
  '& > *': { position: 'relative' },
});
const fullNameClass = css({ [media.medium]: { display: 'none' } });
const shortNameClass = css({
  display: 'none',
  [media.medium]: { display: 'inline' },
});
const currentClass = css({
  position: 'absolute',
  bottom: '3px',
  width: '4px',
  height: '4px',
  borderRadius: corner.full,
  background: color.attention,
});

/** Months beside each other, with the year where it changes. Picks the month a page shows. */
export function MonthStrip({
  label,
  months,
  current,
  selected,
  onChange,
}: MonthStripProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [isCut, setIsCut] = useState(false);
  const chosen = selected[0];

  const noteCut = () => {
    const strip = stripRef.current;
    if (!strip) return;
    setIsCut(strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1);
  };
  useLayoutEffect(() => {
    const strip = stripRef.current;
    const month = strip?.querySelector<HTMLElement>('[aria-current]');
    if (strip && month) {
      // Two months before it stay in sight, and never less than the month itself.
      const { offsetLeft: left, offsetWidth: width } = month;
      const year = strip.firstElementChild?.clientWidth ?? 0;
      strip.scrollLeft = Math.max(
        left - 2 * width - year,
        left + width - strip.clientWidth,
      );
    }
    noteCut();
  }, [chosen, months.length]);

  return (
    <div
      ref={stripRef}
      role="group"
      aria-label={label}
      data-marks
      className={`${stripClass} ${isCut ? cutClass : ''}`}
      onScroll={noteCut}
    >
      {months.map(({ month, alert }, index) => {
        const year = yearOf(month);
        const previous = months[index - 1];
        const startsYear = !previous || yearOf(previous.month) !== year;
        const place = selected.indexOf(month);
        const look =
          place === 0 ? chosenClass : place > 0 ? besideClass : undefined;
        return (
          <Fragment key={month}>
            {startsYear && (
              <span className={yearClass}>
                <Text size="small" tone="mid" weight="medium">
                  {year}
                </Text>
              </span>
            )}
            <PlainButton
              isCurrent={place === 0}
              onPress={() => onChange(month)}
            >
              <span
                className={`${monthClass} ${look ?? ''}`}
                data-mark={place === 0 || undefined}
              >
                <span className={fullNameClass}>
                  {formatMonth(month, 'MMMM')}
                </span>
                <span className={shortNameClass}>
                  {formatMonth(month, 'MMM')}
                </span>
                {alert !== undefined && (
                  <VisuallyHidden>{alert}</VisuallyHidden>
                )}
                {month === current && <span className={currentClass} />}
              </span>
            </PlainButton>
          </Fragment>
        );
      })}
    </div>
  );
}
