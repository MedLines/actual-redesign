import { useRef } from 'react';
import { TextField as AriaTextField, Input } from 'react-aria-components';

import { css } from '@emotion/css';

import { FieldFrame, type FieldProps } from '../internal/FieldFrame';
import { fieldBox, type FieldLook } from '../internal/styles';
import { theme } from '../theme';

const { color, corner, size, space, text, weight } = theme;

type TextFieldProps = FieldProps & {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Brings up the right keyboard on a phone and lets the browser fill it in. */
  type?: 'text' | 'email' | 'url';
  /** `row` is for editing inside a table, `title` for a name on top of a card that you change in place. */
  look?: FieldLook | 'title';
  autoFocus?: boolean;
  /** Leaving the field or pressing Enter in it. */
  onCommit?: (value: string) => void;
};

const inputClass = {
  box: css(fieldBox('box')),
  row: css(fieldBox('row')),
  title: css({
    width: `calc(100% + ${space[16]})`,
    height: size.row,
    margin: `-${space[8]}`,
    padding: `0 ${space[8]}`,
    border: 0,
    borderRadius: corner.block,
    background: 'none',
    fontSize: text.title,
    fontWeight: weight.medium,
    letterSpacing: '-0.02em',
    textOverflow: 'ellipsis',
    '&[data-hovered], &[data-focused]': { background: color.fill },
    '&[data-focus-visible]': {
      outline: `2px solid ${color.focus}`,
      outlineOffset: '2px',
    },
  }),
};

/** One line of text. For more lines use `TextArea`, for money `AmountField`. */
export function TextField({
  value,
  onChange,
  placeholder,
  type = 'text',
  look = 'box',
  autoFocus,
  onCommit,
  isDisabled,
  isRequired,
  ...frame
}: TextFieldProps) {
  const before = useRef(value);
  return (
    <AriaTextField
      value={value}
      onChange={onChange}
      type={type}
      autoFocus={autoFocus}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={frame.error !== undefined}
      onFocus={() => {
        before.current = value;
      }}
      onBlur={() => onCommit?.(value)}
      onKeyDown={event => {
        if (event.key === 'Enter') onCommit?.(value);
        if (event.key === 'Escape' && look === 'title') {
          onChange(before.current);
        }
        event.continuePropagation();
      }}
      validationBehavior="aria"
    >
      <FieldFrame
        {...frame}
        isLabelHidden={frame.isLabelHidden || look === 'title'}
      >
        <Input className={inputClass[look]} placeholder={placeholder} />
      </FieldFrame>
    </AriaTextField>
  );
}
