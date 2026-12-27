import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { motion } from '../motion';
import { Icon } from '../primitives/Icon';
import { PlainButton } from '../primitives/PlainButton';
import { theme } from '../theme';

import { formatMonth } from '@/lib/months';

const { color, corner, shadow, space, text, weight } = theme;

type MonthStripReturnProps = {
  /** The month it is now, `2026-12`. */
  month: string;
  /** Where it lies. */
  side: 'start' | 'end';
  onPress: () => void;
};

const placeClass = css({
  position: 'absolute',
  zIndex: 2,
  top: space[4],
  ...motion.appear,
});
// Beside the year, which stays readable.
const sides = {
  start: css({ left: '56px' }),
  end: css({ right: 0 }),
};
const chipClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[4],
  height: space[24],
  padding: `0 ${space[12]} 0 ${space[8]}`,
  borderRadius: corner.full,
  background: color.picked,
  boxShadow: `0 0 0 1px ${color.line}, ${shadow.picked}`,
  color: color.ink,
  fontSize: text.small,
  fontWeight: weight.medium,
  whiteSpace: 'nowrap',
});
const endChipClass = css({
  flexDirection: 'row-reverse',
  padding: `0 ${space[8]} 0 ${space[12]}`,
});

/** In a `MonthStrip`, the way back to the month it is now. */
export function MonthStripReturn({
  month,
  side,
  onPress,
}: MonthStripReturnProps) {
  const { t } = useTranslation();
  const name = formatMonth(month, 'MMM yyyy');
  return (
    <span className={`${placeClass} ${sides[side]}`}>
      <PlainButton
        label={t('Back to {{month}}', { month: name })}
        onPress={onPress}
      >
        <span className={`${chipClass} ${side === 'end' ? endChipClass : ''}`}>
          <Icon
            name={side === 'start' ? 'chevron-left' : 'chevron-right'}
            size={14}
          />
          {name}
        </span>
      </PlainButton>
    </span>
  );
}
