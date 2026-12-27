import type { ReactNode } from 'react';
import { Checkbox as AriaCheckbox } from 'react-aria-components';

import { css } from '@emotion/css';

import { media, theme } from '../theme';

const { color, corner, space } = theme;

type CheckboxProps = {
  /** The words beside it. */
  children?: ReactNode;
  /** Its name for screen readers when there are no words, as at the start of a row. */
  label?: string;
  isSelected: boolean;
  /** Some of the rows below are picked, but not all. */
  isIndeterminate?: boolean;
  isDisabled?: boolean;
  /** `row` picks a row of a table, `pale` one of very many, and waits for the pointer. */
  look?: 'form' | 'row' | 'pale';
  onChange: (isSelected: boolean) => void;
};

const checkboxClass = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: space[8],
  minHeight: '36px',
  cursor: 'pointer',
  '&[data-disabled]': { opacity: 0.4, cursor: 'default' },
  [media.phone]: { minHeight: '44px' },
});
const rowClass = css({ padding: `0 ${space[8]}`, margin: `0 -${space[8]}` });
const boxClass = css({
  display: 'grid',
  flex: 'none',
  placeItems: 'center',
  width: '16px',
  height: '16px',
  border: `1.5px solid ${color.inkFaint}`,
  borderRadius: corner.check,
  color: color.onAction,
  '& path': { visibility: 'hidden' },
  '[data-selected] &, [data-indeterminate] &': {
    borderColor: color.action,
    background: color.action,
    '& path': { visibility: 'visible' },
  },
  '[data-focus-visible] &': {
    outline: `2px solid ${color.focus}`,
    outlineOffset: '2px',
  },
});
const rowBoxClass = css({ borderWidth: '1px' });
const paleBoxClass = css({
  borderColor: color.line,
  '[data-hovered] > &, [data-focus-visible] > &': {
    borderColor: color.inkFaint,
  },
});

const boxLooks = {
  form: '',
  row: rowBoxClass,
  pale: `${rowBoxClass} ${paleBoxClass}`,
};

/** Picks things in a list, or says yes in a form. For a setting that works at once use `Switch`. */
export function Checkbox({
  children,
  label,
  isSelected,
  isIndeterminate = false,
  isDisabled,
  look = 'form',
  onChange,
}: CheckboxProps) {
  return (
    <AriaCheckbox
      slot={null}
      className={`${checkboxClass} ${look === 'form' ? '' : rowClass}`}
      aria-label={label}
      isSelected={isSelected}
      isIndeterminate={isIndeterminate}
      isDisabled={isDisabled}
      onChange={onChange}
    >
      <span className={`${boxClass} ${boxLooks[look]}`}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d={isIndeterminate ? 'M4.5 8h7' : 'm4.2 8.4 2.6 2.5 5-5.6'} />
        </svg>
      </span>
      {children}
    </AriaCheckbox>
  );
}
