import {
  TextArea as AriaTextArea,
  TextField as AriaTextField,
} from 'react-aria-components';

import { css } from '@emotion/css';

import { FieldFrame, type FieldProps } from '../internal/FieldFrame';
import { fieldBox } from '../internal/styles';
import { theme } from '../theme';

type TextAreaProps = FieldProps & {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** How many lines it shows before it scrolls. */
  rows?: 2 | 3 | 6 | 12;
  autoFocus?: boolean;
  onCommit?: (value: string) => void;
};

const areaClass = css({
  ...fieldBox(),
  height: 'auto',
  padding: `${theme.space[12]} ${theme.space[16]}`,
  borderRadius: theme.corner.notice,
  lineHeight: 1.4,
  resize: 'none',
});

/** Several lines of text, for a note. */
export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
  autoFocus,
  onCommit,
  isDisabled,
  isRequired,
  ...frame
}: TextAreaProps) {
  return (
    <AriaTextField
      value={value}
      onChange={onChange}
      autoFocus={autoFocus}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={frame.error !== undefined}
      onBlur={() => onCommit?.(value)}
      validationBehavior="aria"
    >
      <FieldFrame {...frame}>
        <AriaTextArea
          className={areaClass}
          placeholder={placeholder}
          rows={rows}
        />
      </FieldFrame>
    </AriaTextField>
  );
}
