import { useLayoutEffect, useRef, useState } from 'react';
import {
  TextField as AriaTextField,
  Input,
  Label,
} from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import {
  amountInputClass,
  barAmountClass,
  barAmountLabelClass,
  filledCellClass,
  fullWidthLineClass,
  toEndClass,
  largeAmountClass,
} from '../internal/amountFieldStyles';
import { FieldFrame, type FieldProps } from '../internal/FieldFrame';

import { maskAmount, useFormat } from './FormatProvider';

import { formatMoney, parseMoney } from '@/lib/money';

type AmountFieldProps = FieldProps & {
  /** Whole cents. `null` is an empty field. */
  value: number | null;
  /** Gets `null` while the field is empty or cannot be read. */
  onChange: (value: number | null) => void;
  /**
   * `box` stands in a form, `row` in a table, `bar` is wide with its label
   * inside, `large` is the amount a dialog is about, `line` ends a line of facts,
   * `cell` is an amount in a table that you change in place.
   */
  look?: 'box' | 'row' | 'bar' | 'large' | 'line' | 'cell';
  /** `end` lines up the digits of a `box` with the amounts below it. */
  align?: 'start' | 'end';
  /** The line of a `large` amount fills its column. Without it the line is as long as the amount. */
  isFullWidth?: boolean;
  /** A `cell` that always shows its box, for several months beside each other. */
  hasFill?: boolean;
  /** `hide` leaves the cents out of a `cell` or `line` until you type in it. */
  fraction?: 'auto' | 'hide';
  /** An empty `row` says 0.00, where an amount has to be typed. */
  showsZero?: boolean;
  autoFocus?: boolean;
  /** Leaving the field or pressing Enter, with an amount that could be read. */
  onCommit?: (value: number | null) => void;
};

/**
 * Money you type. It also works out sums: `120 / 3 + 5`. What it cannot read
 * stays in the field with an error.
 */
export function AmountField({
  value,
  onChange,
  look = 'box',
  align = 'start',
  isFullWidth = false,
  hasFill = false,
  fraction = 'auto',
  showsZero = false,
  autoFocus,
  onCommit,
  isDisabled,
  isRequired,
  error,
  ...frame
}: AmountFieldProps) {
  const { t } = useTranslation();
  const { money, hidesAmounts } = useFormat();
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // In place, it reads as an amount until you are in it.
  const isAtRest = (look === 'cell' || look === 'line') && !isFocused;
  const write = (cents: number | null) => {
    if (cents === null) return '';
    if (!isAtRest) {
      return formatMoney(cents, money, { symbol: false, fraction: 'show' });
    }
    const amount = formatMoney(cents, money, { fraction });
    return hidesAmounts && !isHovered ? maskAmount(amount) : amount;
  };
  useLayoutEffect(() => {
    if (isFocused) inputRef.current?.select();
  }, [isFocused]);

  // What was typed, until the field is left with an amount that could be read.
  const [draft, setDraft] = useState<string | null>(null);
  const [isUnreadable, setIsUnreadable] = useState(false);

  const before = useRef(value);

  const finish = () => {
    if (draft === null) return;
    const amount = draft.trim() === '' ? null : parseMoney(draft, money);
    if (amount === null && draft.trim() !== '') {
      setIsUnreadable(true);
      return;
    }
    setDraft(null);
    onCommit?.(amount);
  };
  const message =
    error ??
    (isUnreadable
      ? t('Write a number or a sum, such as 12.50 + 3')
      : undefined);

  const symbol = money.currency.symbol && (
    <span aria-hidden>{money.currency.symbol}</span>
  );
  const placeholders = {
    box: undefined,
    row: showsZero
      ? formatMoney(0, money, { symbol: false, fraction: 'show' })
      : undefined,
    bar: write(0),
    line: write(0),
    cell: formatMoney(0, money, { symbol: false, fraction: 'hide' }),
    large: formatMoney(0, money, { symbol: false, fraction: 'show' }),
  };
  const input = (
    <Input
      ref={inputRef}
      className={`${amountInputClass[look]} ${hasFill ? filledCellClass : ''} ${align === 'end' ? toEndClass : ''}`}
      inputMode={look === 'row' || look === 'cell' ? undefined : 'decimal'}
      autoComplete="off"
      placeholder={placeholders[look]}
      onHoverChange={setIsHovered}
    />
  );
  return (
    <AriaTextField
      value={draft ?? write(value)}
      onChange={next => {
        setDraft(next);
        setIsUnreadable(false);
        onChange(parseMoney(next, money));
      }}
      onFocus={() => {
        before.current = value;
        setIsFocused(true);
      }}
      onBlur={() => {
        setIsFocused(false);
        finish();
      }}
      onKeyDown={event => {
        if (event.key === 'Enter') finish();
        if (event.key === 'Escape' && draft !== null && look === 'cell') {
          setDraft(null);
          setIsUnreadable(false);
          onChange(before.current);
          return;
        }
        event.continuePropagation();
      }}
      autoFocus={autoFocus}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={message !== undefined}
      validationBehavior="aria"
    >
      <FieldFrame
        {...frame}
        isLabelHidden={
          frame.isLabelHidden || ['large', 'line', 'cell'].includes(look)
        }
        error={message}
        labelPlacement={look === 'bar' ? 'inside' : 'above'}
      >
        {look === 'large' && (
          <div
            className={`${largeAmountClass} ${isFullWidth ? fullWidthLineClass : ''}`}
          >
            {money.symbolPosition === 'before' && symbol}
            {input}
            {money.symbolPosition === 'after' && symbol}
          </div>
        )}
        {look === 'bar' && (
          <div className={barAmountClass}>
            <Label className={barAmountLabelClass}>{frame.label}</Label>
            {input}
          </div>
        )}
        {look !== 'large' && look !== 'bar' && input}
      </FieldFrame>
    </AriaTextField>
  );
}
