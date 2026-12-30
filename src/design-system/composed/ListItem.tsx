import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { putAside } from '../internal/styles';
import { useHold } from '../internal/useHold';
import { motion } from '../motion';
import { Amount, type AmountTone } from '../primitives/Amount';
import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { media, theme, type Hue } from '../theme';

const { color, corner, hue, space } = theme;

type ListItemProps = {
  /** A `CategoryIcon`. */
  picture?: ReactNode;
  /** Words, or a `Tag`. */
  name: ReactNode;
  /** Under the name, one quiet line. */
  detail?: ReactNode;
  /** Under those, a line of `Tag`s. */
  tags?: ReactNode;
  /** `SparkColumns`, between the name and the amount. */
  chart?: ReactNode;
  /** Whole cents. */
  amount?: number;
  amountTone?: AmountTone;
  /** The name of the amount for `sendMoney`. */
  amountPlace?: string;
  fraction?: 'auto' | 'hide';
  /** Under the amount: a `Badge` or a word. */
  state?: ReactNode;
  /** After the amount: a `ClearedMark`, a `Menu` or a `Switch`. */
  end?: ReactNode;
  /** Under everything, a `CategoryBar`. The amount is what counts then, so it is larger. */
  bar?: ReactNode;
  /** `large` for the pages on a phone: a menu to go through, not a list to compare. */
  size?: 'regular' | 'large';
  /** Rows with a bar closer together, where a page has many of them. */
  isDense?: boolean;
  isSelected?: boolean;
  /** Hidden or finished, and shown because someone asked for it. */
  isDimmed?: boolean;
  /** A box in this colour: the one that is the answer. */
  tint?: Hue;
  href?: string;
  onPress?: () => void;
  /** A long press, to start picking several. Offer the same in a menu, for a keyboard. */
  onHold?: () => void;
};

const itemClass = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: `var(--item-gap, ${space[12]})`,
  minHeight: '44px',
  margin: `0 ${space[8]}`,
  padding: `${space[8]} ${space[12]}`,
  borderRadius: corner.row,
  [media.hover]: { '&:hover': { background: color.rowHover } },
  [media.phone]: {
    margin: 0,
    padding: `${space[8]} ${space[16]}`,
    borderRadius: 0,
  },
});
/**
 * The whole row takes the press, also where its end is. What stands there and
 * can be pressed itself still does its own thing.
 */
const pressableClass = css({
  isolation: 'isolate',
  '--press-opacity': 1,
  '&& > [data-press] > *': {
    position: 'static',
    '&::after': {
      content: '""',
      position: 'absolute',
      zIndex: -1,
      inset: 0,
      width: 'auto',
      height: 'auto',
      translate: 'none',
    },
  },
  '& > [data-end]': {
    display: 'flex',
    flex: 'none',
    alignItems: 'center',
    pointerEvents: 'none',
    '& :is(a, button, input, label, [role="button"])': {
      pointerEvents: 'auto',
    },
  },
  ...motion.rowPress('[data-press] > [data-pressed]'),
});
const largeClass = css({ '&&': { minHeight: '64px' } });
const withBarClass = css({
  '&&': { paddingBlock: `${space[8]} ${space[12]}` },
  // The picture stands beside the words, not beside the bar.
  '& [data-picture]': { alignSelf: 'flex-start', marginTop: space[4] },
});
const denseClass = css({
  '&&&': { paddingBlock: `${space[4]} ${space[8]}` },
  '--bar-height': '9px',
});
const selectedClass = css({ '&&': { background: color.fill } });
const dimmedClass = css(putAside);
const tintClass = css({
  '&&': {
    margin: 0,
    padding: `${space[8]} ${space[16]} ${space[8]} ${space[8]}`,
    borderRadius: corner.list,
    background: hue.wash,
    '--color-ink-dim': color.inkMid,
  },
  '& [data-picture] > *': { background: color.card },
});
const nameClass = css({ flex: 1, minWidth: 0 });
const lineClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: `var(--item-gap, ${space[12]})`,
  width: '100%',
});
const tagsClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: space[4],
  marginTop: space[4],
});
const amountClass = css({
  flex: 'none',
  lineHeight: 1.25,
  textAlign: 'right',
});
// Every amount takes the same room, so the charts of a list line up.
const besideChartClass = css({ width: '96px' });
const stateClass = css({ lineHeight: '18px' });
// Closer to its own words than to the next row.
const barClass = css({ marginTop: space[4] });
const contentClass = css({ flex: 1, minWidth: 0 });

/** One thing on a phone or in a panel, where there is no room for columns: a picture, a name, an amount. */
export function ListItem({
  picture,
  name,
  detail,
  tags,
  chart,
  amount,
  amountTone,
  amountPlace,
  fraction,
  state,
  end,
  bar,
  size = 'regular',
  isDense = false,
  isSelected = false,
  isDimmed = false,
  tint,
  href,
  onPress,
  onHold,
}: ListItemProps) {
  const { holdHandlers, unlessHeld } = useHold(onHold);
  const content = (
    <span className={contentClass}>
      <span className={lineClass}>
        <span className={nameClass}>
          {typeof name === 'string' ? (
            <Text size={size === 'large' ? 'title' : 'body'} wrap="truncate">
              {name}
            </Text>
          ) : (
            name
          )}
          {detail !== undefined && (
            <Text size="small" tone="dim" weight="medium" wrap="truncate">
              {detail}
            </Text>
          )}
          {tags && <span className={tagsClass}>{tags}</span>}
        </span>
        {chart}
        {(amount !== undefined || state !== undefined) && (
          <span
            className={`${amountClass} ${chart ? besideChartClass : ''}`}
            data-side="end"
          >
            {amount !== undefined && (
              <Amount
                value={amount}
                place={amountPlace}
                size={bar ? 'title' : 'body'}
                tone={amountTone}
                fraction={fraction}
              />
            )}
            {state !== undefined && <div className={stateClass}>{state}</div>}
          </span>
        )}
      </span>
      {bar && <div className={barClass}>{bar}</div>}
    </span>
  );
  const shownPicture = picture && <span data-picture>{picture}</span>;
  const isPressable = href !== undefined || onPress !== undefined;
  return (
    <li
      className={`${itemClass} ${isPressable ? pressableClass : ''} ${size === 'large' ? largeClass : ''} ${bar ? withBarClass : ''} ${isDense ? denseClass : ''} ${isSelected ? selectedClass : ''} ${isDimmed ? dimmedClass : ''} ${tint ? tintClass : ''}`}
      data-hue={tint}
      data-chosen={isSelected || undefined}
      data-moves="row"
      {...holdHandlers}
    >
      {isPressable ? (
        <div className={contentClass} data-press>
          <PlainButton
            isFullWidth
            href={href}
            onPress={onPress && unlessHeld(onPress)}
          >
            <span className={lineClass}>
              {shownPicture}
              {content}
            </span>
          </PlainButton>
        </div>
      ) : (
        <>
          {shownPicture}
          {content}
        </>
      )}
      {isPressable && end ? <span data-end>{end}</span> : end}
    </li>
  );
}
