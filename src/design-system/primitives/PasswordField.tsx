import { useState } from 'react';
import { TextField as AriaTextField, Input } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { FieldFrame, type FieldProps } from '../internal/FieldFrame';
import { fieldBox } from '../internal/styles';
import { theme } from '../theme';

import { IconButton } from './IconButton';

type PasswordFieldProps = FieldProps & {
  value: string;
  onChange: (value: string) => void;
  /** Lets a password manager fill in the old one or suggest a new one. */
  purpose?: 'current' | 'new';
  autoFocus?: boolean;
};

const boxClass = css({ position: 'relative' });
const inputClass = css({ ...fieldBox(), paddingRight: theme.space[48] });
const revealClass = css({
  position: 'absolute',
  insetBlock: 0,
  right: theme.space[4],
  display: 'grid',
  placeItems: 'center',
});

/** A password, with a button to see what was typed. */
export function PasswordField({
  value,
  onChange,
  purpose = 'current',
  autoFocus,
  isDisabled,
  isRequired,
  ...frame
}: PasswordFieldProps) {
  const { t } = useTranslation();
  const [isShown, setIsShown] = useState(false);
  return (
    <AriaTextField
      value={value}
      onChange={onChange}
      type={isShown ? 'text' : 'password'}
      autoComplete={`${purpose}-password`}
      autoFocus={autoFocus}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={frame.error !== undefined}
      validationBehavior="aria"
    >
      <FieldFrame {...frame}>
        <div className={boxClass}>
          <Input className={inputClass} />
          <span className={revealClass}>
            <IconButton
              icon={isShown ? 'eye-off' : 'eye'}
              label={isShown ? t('Hide password') : t('Show password')}
              size="row"
              look="quiet"
              isDisabled={isDisabled}
              onPress={() => setIsShown(!isShown)}
            />
          </span>
        </div>
      </FieldFrame>
    </AriaTextField>
  );
}
