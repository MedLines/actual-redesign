import type { ReactNode } from 'react';
import { Button as AriaButton, Link as AriaLink } from 'react-aria-components';

import { css } from '@emotion/css';

import {
  buttonStyle,
  type ButtonSize,
  type ButtonTone,
  type ButtonVariant,
} from '../internal/buttonStyles';
import { truncate } from '../internal/styles';
import { useIsTight } from '../useMedia';

import { Icon, type IconName } from './Icon';
import { IconButton } from './IconButton';

type ButtonProps = {
  children: ReactNode;
  /** `main` is the filled one, at most one in a card or dialog. `field` ends a row of settings and opens a dialog, beside a quiet `Select`. `onPopover` is for toasts and other dark surfaces. */
  variant?: ButtonVariant;
  /** `danger` takes something away for good. */
  tone?: ButtonTone;
  /** `small` goes inside rows and cards, `large` in dialogs. */
  size?: ButtonSize;
  icon?: IconName;
  /** After the words. A chevron says that a menu opens. */
  endIcon?: IconName;
  /** Takes all the room there is, beside others or alone. */
  isFullWidth?: boolean;
  /** In a window up to 960 wide only the `icon` shows, and the words become its name and tip. For the `light` button of a page header. */
  collapses?: boolean;
  isDisabled?: boolean;
  autoFocus?: boolean;
  /** Goes to an address instead of doing something. */
  href?: string;
  /** Opens another site in its own tab. */
  isExternal?: boolean;
  /** `submit` sends the form it stands in. */
  type?: 'button' | 'submit';
  onPress?: () => void;
};

const labelClass = css(truncate);

/** Words you press. For an icon alone use `IconButton`, inside a sentence `TextLink`. */
export function Button({
  children,
  variant = 'light',
  tone = 'default',
  size = 'regular',
  icon,
  endIcon,
  isFullWidth = false,
  collapses = false,
  isDisabled,
  autoFocus,
  href,
  isExternal = false,
  type = 'button',
  onPress,
}: ButtonProps) {
  const isTight = useIsTight();
  if (collapses && isTight && icon && typeof children === 'string') {
    return (
      <IconButton
        icon={icon}
        label={children}
        look="raised"
        isDisabled={isDisabled}
        href={href}
        isExternal={isExternal}
        onPress={onPress}
      />
    );
  }
  const className = css(
    buttonStyle({
      variant,
      size,
      tone,
      isFullWidth,
      isSpread: isFullWidth && endIcon !== undefined,
    }),
  );
  const content = (
    <>
      {icon && <Icon name={icon} />}
      <span className={labelClass}>{children}</span>
      {endIcon && <Icon name={endIcon} size={16} />}
    </>
  );
  const shared = { className, isDisabled, autoFocus, onPress };
  return href === undefined ? (
    <AriaButton type={type} {...shared}>
      {content}
    </AriaButton>
  ) : (
    <AriaLink
      href={href}
      {...shared}
      {...(isExternal && { target: '_blank', rel: 'noreferrer' })}
    >
      {content}
    </AriaLink>
  );
}
