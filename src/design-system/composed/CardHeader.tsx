import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { BesideNumber } from '../internal/BesideNumber';
import { Amount } from '../primitives/Amount';
import { Heading } from '../primitives/Heading';
import { Icon } from '../primitives/Icon';
import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { media, theme } from '../theme';

const { color, corner, space } = theme;

type CardHeaderProps = {
  title: string;
  /** `strip` closes off the top of a card with rows, `plain` is a title above a chart or a form. */
  look?: 'strip' | 'plain';
  /** The total of the card, in whole cents. */
  amount?: number;
  /** In front of the total, `Balance`, where no column says what it is. */
  amountLabel?: string;
  /** An `IconButton`, a `Menu` or a small `Button`. */
  actions?: ReactNode;
  /** With `onToggle` the title folds the card away. */
  isOpen?: boolean;
  onToggle?: () => void;
  /** What the name does when only the chevron folds: on a phone, open a `Sheet`. */
  onTitlePress?: () => void;
  /** Opens the thing the card is about. */
  href?: string;
};

const looks = {
  strip: css({
    height: '44px',
    marginBottom: space[8],
    padding: `0 ${space[8]} 0 ${space[20]}`,
    borderRadius: `${corner.card} ${corner.card} 0 0`,
    background: color.band,
    boxShadow: `inset 0 -1px 0 ${color.line}`,
    [media.phone]: {
      padding: `0 ${space[8]} 0 ${space[16]}`,
    },
  }),
  plain: css({
    minHeight: '24px',
    marginBottom: space[8],
    // Buttons are higher than the title and must not push it down.
    '& > :last-child': { marginBlock: `-${space[8]}` },
    '&:has(button, a)': {
      marginRight: `-${space[8]}`,
      marginBottom: space[12],
    },
    [media.phone]: { minHeight: '32px', marginBottom: 0 },
  }),
};
const headerClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  minWidth: 0,
  '& button > svg': { color: color.inkDim },
});
// Beside a total with a label the name is a part of the list, not the title of a card.
const withLabelClass = css({
  [media.phone]: { '& h2': { fontSize: theme.text.body, lineHeight: 1.4 } },
});
// Equal styles share one class, which stands where it was first written. `&&` lets this one win anywhere.
const foldedClass = css({
  '&&': {
    marginBottom: `-${space[8]}`,
    borderRadius: corner.card,
    boxShadow: 'none',
  },
});
// A finger needs more than the picture of the chevron.
const foldClass = css({
  display: 'flex',
  marginLeft: `-${space[8]}`,
  '& > button': {
    justifyContent: 'center',
    minWidth: space[40],
    minHeight: space[40],
    color: color.inkDim,
  },
});
const endClass = css({
  display: 'flex',
  flex: 'none',
  alignItems: 'center',
  gap: space[8],
  marginLeft: 'auto',
});
const amountClass = css({
  display: 'flex',
  alignItems: 'baseline',
  gap: space[8],
  paddingRight: space[12],
  // The names lead on a phone, where nothing lines up with the totals.
  [media.phone]: {
    paddingRight: space[8],
    '&& > :last-child': { fontSize: theme.text.body },
  },
});

/** The title of a card, with its total and its actions. */
export function CardHeader({
  title,
  look = 'strip',
  amount,
  amountLabel,
  actions,
  isOpen = true,
  onToggle,
  onTitlePress,
  href,
}: CardHeaderProps) {
  const { t } = useTranslation();
  const heading = <Heading level={2}>{title}</Heading>;
  const foldLabel = isOpen
    ? t('Fold {{name}}', { name: title })
    : t('Unfold {{name}}', { name: title });
  const chevron = (
    <Icon name="chevron-down" size={16} turn={isOpen ? 'none' : 'left'} />
  );
  return (
    <header
      className={`${headerClass} ${looks[look]} ${!isOpen && look === 'strip' ? foldedClass : ''} ${amountLabel === undefined ? '' : withLabelClass}`}
    >
      {onToggle && !onTitlePress && (
        <PlainButton isExpanded={isOpen} onPress={onToggle} label={foldLabel}>
          {heading}
          {chevron}
        </PlainButton>
      )}
      {onTitlePress && (
        <PlainButton onPress={onTitlePress}>{heading}</PlainButton>
      )}
      {onToggle && onTitlePress && (
        <span className={foldClass}>
          <PlainButton isExpanded={isOpen} onPress={onToggle} label={foldLabel}>
            {chevron}
          </PlainButton>
        </span>
      )}
      {!onToggle &&
        !onTitlePress &&
        (href === undefined ? (
          heading
        ) : (
          <PlainButton href={href}>{heading}</PlainButton>
        ))}
      <div className={endClass}>
        {amount !== undefined && (
          <span className={amountClass} data-side="end">
            {amountLabel !== undefined && (
              <BesideNumber number={amount}>
                <Text size="small" tone="soft" weight="medium">
                  {amountLabel}
                </Text>
              </BesideNumber>
            )}
            <Amount
              value={amount}
              size={amountLabel === undefined ? 'title' : 'body'}
              fraction="hide"
            />
          </span>
        )}
        {actions}
      </div>
    </header>
  );
}
