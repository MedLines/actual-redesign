import type { ReactNode } from 'react';
import { Button as AriaButton, Link as AriaLink } from 'react-aria-components';

import { css } from '@emotion/css';

import { fingerTarget } from '../internal/styles';
import { motion } from '../motion';
import { media, theme } from '../theme';

type PlainButtonProps = {
  /** Another part, such as a heading or a whole row, that becomes something to press. */
  children: ReactNode;
  /** Its name, when what it holds does not say what a press does. */
  label?: string;
  /** Says whether what it opens is open. */
  isExpanded?: boolean;
  isFullWidth?: boolean;
  /** It is the one of its kind that is open now. */
  isCurrent?: boolean;
  isDisabled?: boolean;
  href?: string;
  onPress?: () => void;
};

/** Makes another part pressable without changing how it looks. For words use `Button` or `TextLink`. */
export function PlainButton({
  children,
  label,
  isExpanded,
  isFullWidth = false,
  isCurrent = false,
  isDisabled,
  href,
  onPress,
}: PlainButtonProps) {
  const className = css({
    display: 'flex',
    flex: isFullWidth ? '1 1 auto' : '0 1 auto',
    alignItems: 'center',
    gap: theme.space[8],
    width: isFullWidth ? '100%' : undefined,
    minWidth: 0,
    borderRadius: theme.corner.small,
    letterSpacing: 'normal',
    cursor: 'pointer',
    [media.phone]: {
      ...motion.fade,
      ...fingerTarget,
      // A short word is still something to hit. A whole line gets its height from the list.
      ...(!isFullWidth && {
        minWidth: theme.space[24],
        minHeight: theme.space[24],
      }),
    },
  });
  const shared = { className, 'aria-label': label, isDisabled, onPress };
  return href === undefined ? (
    <AriaButton
      {...shared}
      aria-expanded={isExpanded}
      aria-current={isCurrent || undefined}
    >
      {children}
    </AriaButton>
  ) : (
    <AriaLink
      {...shared}
      href={href}
      aria-current={isCurrent ? 'page' : undefined}
    >
      {children}
    </AriaLink>
  );
}
