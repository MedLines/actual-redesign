import { Fragment, type ReactNode } from 'react';

import { css } from '@emotion/css';

import { BesideNumber } from '../internal/BesideNumber';
import { Figure } from '../internal/Figure';
import { Amount, type AmountTone } from '../primitives/Amount';
import { Heading } from '../primitives/Heading';
import { Icon } from '../primitives/Icon';
import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { VisuallyHidden } from '../primitives/VisuallyHidden';
import { media, theme } from '../theme';

type AmountSummaryProps = {
  /** What the amount is, `To Budget`. */
  title: string;
  /** Off where a heading above already says it. A screen reader still hears it. */
  isTitleShown?: boolean;
  /** Shows what the amount is made of. */
  onTitlePress?: () => void;
  /** Whole cents. What is not money comes as text, `63`. */
  value: number | string;
  /** Small after a text, `%` or `days`. */
  unit?: string;
  fraction?: 'auto' | 'hide';
  tone?: AmountTone;
  sign?: 'auto' | 'always';
  /** On the line of the amount, `of $2,805`. */
  aside?: ReactNode;
  /** Under the amount, one sentence that explains it. */
  detail?: ReactNode;
  /** Its name for `sendMoney`. */
  place?: string;
  /** `center` for a card with nothing but this number. */
  align?: 'start' | 'center';
  /** At the end, level with the amount: a button, or `Facts` in columns. On a phone facts go below. */
  end?: ReactNode;
};

const summaryClass = css({
  display: 'flex',
  alignItems: 'flex-end',
  gap: theme.space[12],
  [media.phone]: {
    flexWrap: 'wrap',
    alignItems: 'center',
    '& > dl': { flexBasis: '100%' },
  },
});
const centerClass = css({
  textAlign: 'center',
  '& > div > *': { justifyContent: 'center' },
});
const textClass = css({ flex: 1, minWidth: 0 });
const lineClass = css({
  display: 'flex',
  alignItems: 'baseline',
  gap: theme.space[8],
  height: theme.space[40],
  color: theme.color.inkDim,
  lineHeight: theme.space[40],
  '& > :first-child': { color: theme.color.ink },
});

/** The one big number of a card, with what it is and what it means. */
export function AmountSummary({
  title,
  isTitleShown = true,
  onTitlePress,
  value,
  unit,
  fraction,
  tone,
  sign,
  aside,
  detail,
  place,
  align = 'start',
  end,
}: AmountSummaryProps) {
  const Shell = isTitleShown ? Fragment : VisuallyHidden;
  const heading = (
    <Heading level={2} look="label">
      {title}
    </Heading>
  );
  return (
    <div className={`${summaryClass} ${align === 'center' ? centerClass : ''}`}>
      <div className={textClass}>
        {onTitlePress ? (
          <PlainButton onPress={onTitlePress}>
            {heading}
            <Icon name="chevron-right" size={14} />
          </PlainButton>
        ) : (
          <Shell>{heading}</Shell>
        )}
        <div className={lineClass}>
          <span>
            {typeof value === 'number' ? (
              <Amount
                value={value}
                size="display"
                place={place}
                tone={tone}
                sign={sign}
                fraction={fraction}
              />
            ) : (
              <Figure text={value} unit={unit} />
            )}
          </span>
          {aside && <BesideNumber number={value}>{aside}</BesideNumber>}
        </div>
        {detail !== undefined && (
          <Text as="p" size="small" tone="soft">
            {detail}
          </Text>
        )}
      </div>
      {end}
    </div>
  );
}
