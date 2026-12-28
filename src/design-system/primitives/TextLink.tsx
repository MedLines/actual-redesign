import type { ReactNode } from 'react';
import { Button as AriaButton, Link as AriaLink } from 'react-aria-components';

import { css } from '@emotion/css';

import { fingerTarget } from '../internal/styles';
import { media, theme } from '../theme';

type TextLinkProps = {
  children: ReactNode;
  /** `underline` stands in or below text, `plain` is a name in a row that opens something. */
  look?: 'underline' | 'plain';
  size?: 'body' | 'small';
  /** Not in a sentence or right above another one, so a finger gets more room. */
  isAlone?: boolean;
  /** `negative` for a word that says what is wrong. */
  tone?: 'default' | 'negative';
  href?: string;
  /** Opens another site in its own tab. */
  isExternal?: boolean;
  onPress?: () => void;
};

const looks = {
  underline: css({
    color: theme.color.inkMid,
    textDecoration: 'underline',
    textDecorationThickness: '1px',
    textUnderlineOffset: '4px',
    '&[data-hovered]': { color: theme.color.ink },
  }),
  plain: css({
    [media.phone]: fingerTarget,
    '&[data-hovered]': {
      color: theme.color.ink,
      textDecoration: 'underline',
      textDecorationThickness: '1px',
      textUnderlineOffset: '4px',
    },
  }),
};

const aloneClass = css({ [media.phone]: fingerTarget });
const negativeClass = css({ '&&': { color: theme.color.negative } });

/** Words in a line of text that go somewhere or do something small. */
export function TextLink({
  children,
  look = 'underline',
  size = 'body',
  isAlone = false,
  tone = 'default',
  href,
  isExternal = false,
  onPress,
}: TextLinkProps) {
  const className = `${css({
    display: 'inline',
    minWidth: 0,
    fontSize: theme.text[size],
    fontWeight:
      look === 'underline' && size === 'body' ? theme.weight.medium : undefined,
    letterSpacing: 'normal',
    cursor: 'pointer',
    borderRadius: theme.corner.check,
  })} ${looks[look]} ${isAlone ? aloneClass : ''} ${tone === 'negative' ? negativeClass : ''}`;
  return href === undefined ? (
    <AriaButton className={className} onPress={onPress}>
      {children}
    </AriaButton>
  ) : (
    <AriaLink
      className={className}
      href={href}
      onPress={onPress}
      {...(isExternal && { target: '_blank', rel: 'noreferrer' })}
    >
      {children}
    </AriaLink>
  );
}
