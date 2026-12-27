import { Input, NumberField as AriaNumberField } from 'react-aria-components';

import { css } from '@emotion/css';

import { FieldFrame, type FieldProps } from '../internal/FieldFrame';
import { fieldBox } from '../internal/styles';
import { theme } from '../theme';

const { color, space, text } = theme;

type NumberFieldProps = FieldProps & {
  /** `null` while it is empty. */
  value: number | null;
  /** When you leave the field or press Enter. */
  onChange: (value: number | null) => void;
  /** After the field, `% a year`. */
  unit?: string;
  min?: number;
  max?: number;
  /** How many digits after the point it keeps. */
  decimals?: number;
};

const lineClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  color: color.inkDim,
  fontSize: text.small,
  whiteSpace: 'nowrap',
});
const inputClass = css(fieldBox(), {
  width: 'auto',
  minWidth: '76px',
  maxWidth: '160px',
  fieldSizing: 'content',
  height: '36px',
  textAlign: 'center',
});

/** A number that is not money: a percentage, a count of days. The arrows up and down change it. For money use `AmountField`. */
export function NumberField({
  value,
  onChange,
  unit,
  min,
  max,
  decimals = 0,
  isDisabled,
  isRequired,
  ...frame
}: NumberFieldProps) {
  return (
    <AriaNumberField
      value={value ?? Number.NaN}
      onChange={next => onChange(Number.isNaN(next) ? null : next)}
      minValue={min}
      maxValue={max}
      formatOptions={{ maximumFractionDigits: decimals }}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={frame.error !== undefined}
    >
      <FieldFrame {...frame}>
        <span className={lineClass}>
          <Input className={inputClass} />
          {unit}
        </span>
      </FieldFrame>
    </AriaNumberField>
  );
}
