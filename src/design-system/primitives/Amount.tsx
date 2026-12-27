import { css } from '@emotion/css';

import { BesideNumber } from '../internal/BesideNumber';
import { displayStyle } from '../internal/displayStyle';
import { RollingText } from '../internal/RollingText';
import { media, theme } from '../theme';

import { useFormat, maskAmount } from './FormatProvider';

import { formatMoney, type FormatMoneyOptions } from '@/lib/money';
import { getSeparators } from '@/lib/number-format';

export type AmountTone = 'plain' | 'negative' | 'balance' | 'income' | 'dim';

type AmountProps = {
  /** Whole cents, `12030` for 120.30. */
  value: number;
  /** `display` is the one big number of a card and draws the cents small. */
  size?: 'display' | 'title' | 'body' | 'small';
  /**
   * `negative` is red below zero, `balance` also goes quiet at zero, `income` is
   * green above zero. The sign always says it too.
   */
  tone?: AmountTone;
  weight?: 'regular' | 'medium';
  sign?: FormatMoneyOptions['sign'];
  fraction?: FormatMoneyOptions['fraction'];
  /** Off in a long table, where the same sign in every row says nothing. */
  hasSymbol?: boolean;
  /** Puts a ~ in front, for a schedule whose amount varies. */
  isApproximate?: boolean;
  /** Its name for `sendMoney`, which lets money travel to and from it. */
  place?: string;
};

const baseClass = {
  position: 'relative',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
} as const;

// Dots of one width, so they do not tell how large the number is. Pointing at them shows it, from the same edge.
const maskedClass = css({
  position: 'relative',
  '& > [data-real]': { position: 'absolute', right: 0, opacity: 0 },
  [media.hover]: {
    '&:hover > [data-real]': { opacity: 1 },
    '&:hover > [data-dots]': { opacity: 0 },
  },
});
const fromStartClass = css({ '& > [data-real]': { right: 'auto', left: 0 } });

const turnsRed = (tone: AmountTone, value: number) =>
  (tone === 'negative' || tone === 'balance') && value < 0;

function toneColor(tone: AmountTone, value: number) {
  if (tone === 'dim' || (tone === 'balance' && value === 0)) {
    return theme.color.inkDim;
  }
  if (turnsRed(tone, value)) return theme.color.negative;
  if (tone === 'income' && value > 0) return theme.color.positive;
  return undefined;
}

/** Money, always written the way the budget is set up. Its digits roll when it changes. */
export function Amount({
  value,
  size = 'body',
  tone = 'plain',
  weight = size === 'display' ? 'regular' : 'medium',
  sign,
  fraction,
  hasSymbol = true,
  isApproximate = false,
  place,
}: AmountProps) {
  const { money, hidesAmounts } = useFormat();
  const written = formatMoney(value, money, {
    sign,
    fraction,
    symbol: hasSymbol,
  });
  const text = isApproximate ? `~${written}` : written;
  const color = toneColor(tone, value);
  const mark =
    size === 'display'
      ? text.lastIndexOf(getSeparators(money.numberFormat).decimal)
      : -1;
  const hasCents = mark > 0 && fraction !== 'hide' && !money.hideFraction;
  const whole = hasCents ? text.slice(0, mark) : text;

  const number = (
    <>
      <RollingText
        text={whole}
        value={value}
        anchor={size === 'display' ? 'start' : 'end'}
      />
      {hasCents && (
        <BesideNumber
          number={value}
          look={turnsRed(tone, value) ? 'negative' : 'small'}
        >
          <RollingText text={text.slice(mark)} value={value} />
        </BesideNumber>
      )}
    </>
  );

  return (
    <span
      data-money={place}
      className={css({
        ...baseClass,
        ...(size === 'display' ? displayStyle : { fontSize: theme.text[size] }),
        color,
        fontWeight: theme.weight[weight],
      })}
    >
      {hidesAmounts ? (
        <span
          className={`${maskedClass} ${size === 'display' ? fromStartClass : ''}`}
        >
          <span data-real aria-hidden>
            {number}
          </span>
          <span data-dots>{maskAmount(text)}</span>
        </span>
      ) : (
        number
      )}
    </span>
  );
}
