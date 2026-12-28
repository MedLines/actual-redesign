import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { lightTitle, truncate } from '../internal/styles';
import { media, theme } from '../theme';

type HeadingProps = {
  children: ReactNode;
  /** The place in the outline of the page. 1 is the page itself, once. */
  level: 1 | 2 | 3;
  /** `page` 32, `section` 18, `label` 13 above a big amount. Follows the level unless set. */
  look?: 'page' | 'section' | 'label';
  /** A page title that stays as light on a phone, where it stands alone. */
  isLight?: boolean;
  /** For a title that is a sentence. It takes the lines it needs. */
  isWrapped?: boolean;
};

const looks = {
  page: css({
    ...truncate,
    fontSize: theme.text.display,
    lineHeight: theme.space[40],
    fontWeight: theme.weight.regular,
    letterSpacing: '-0.028em',
    [media.phone]: {
      fontWeight: `var(--title-weight, ${theme.weight.medium})`,
      letterSpacing: 'var(--title-spacing, -0.035em)',
    },
  }),
  section: css({
    ...truncate,
    fontSize: theme.text.title,
    lineHeight: theme.space[24],
    fontWeight: theme.weight.medium,
    letterSpacing: '-0.02em',
  }),
  label: css({
    color: theme.color.inkDim,
    fontSize: theme.text.small,
    fontWeight: theme.weight.regular,
  }),
};

const lightClass = css(lightTitle);
const wrappedClass = css({
  '&&': { whiteSpace: 'normal', textWrap: 'balance' },
});

/** The title of a page, a card or a group. */
export function Heading({
  children,
  level,
  look,
  isLight = false,
  isWrapped = false,
}: HeadingProps) {
  const Element = `h${level}` as const;
  return (
    <Element
      className={`${looks[look ?? (level === 1 ? 'page' : 'section')]} ${isLight ? lightClass : ''} ${isWrapped ? wrappedClass : ''}`}
    >
      {children}
    </Element>
  );
}
