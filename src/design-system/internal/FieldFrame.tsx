import type { ReactNode } from 'react';
import { FieldError, Label, Text } from 'react-aria-components';

import { css } from '@emotion/css';

import { VisuallyHidden } from '../primitives/VisuallyHidden';
import { theme } from '../theme';

import { labelClass } from './styles';

const messageClass = css({
  display: 'block',
  marginTop: theme.space[4],
  color: theme.color.inkDim,
  fontSize: theme.text.small,
});
const errorClass = css({
  display: 'block',
  marginTop: theme.space[4],
  color: theme.color.negative,
  fontSize: theme.text.small,
  fontWeight: theme.weight.medium,
});

/** What every field takes, whatever is typed or chosen in it. */
export type FieldProps = {
  label: string;
  /** Keeps the label for screen readers only, where the place already says what it is. */
  isLabelHidden?: boolean;
  /** A line of help under the field. */
  description?: ReactNode;
  /** What is wrong and how to put it right. Marks the field as invalid. */
  error?: string;
  isDisabled?: boolean;
  isRequired?: boolean;
};

type FieldFrameProps = Pick<
  FieldProps,
  'label' | 'isLabelHidden' | 'description' | 'error'
> & {
  children: ReactNode;
  /** `inside` when the control draws the label itself. */
  labelPlacement?: 'above' | 'inside';
};

/** The label, help and error around a control. The React Aria field it stands in connects them. */
export function FieldFrame({
  label,
  isLabelHidden = false,
  description,
  error,
  labelPlacement = 'above',
  children,
}: FieldFrameProps) {
  return (
    <>
      {labelPlacement === 'above' &&
        (isLabelHidden ? (
          <VisuallyHidden>
            <Label>{label}</Label>
          </VisuallyHidden>
        ) : (
          <Label className={labelClass}>{label}</Label>
        ))}
      {children}
      {description !== undefined && (
        <Text slot="description" className={messageClass}>
          {description}
        </Text>
      )}
      <FieldError className={errorClass}>{error}</FieldError>
    </>
  );
}
