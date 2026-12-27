import { useContext, type ReactNode } from 'react';
import { Button, Link, TooltipTrigger } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { showWhenCut } from '../internal/showWhenCut';
import { IsCollapsedContext } from '../internal/sidebarContext';
import { truncate } from '../internal/styles';
import { TooltipBubble } from '../internal/TooltipBubble';
import { media, theme } from '../theme';

import { Amount } from './Amount';
import { Badge } from './Badge';
import { Icon } from './Icon';
import { VisuallyHidden } from './VisuallyHidden';

const { color, corner, space, text, weight } = theme;

type AccountItemProps = {
  name: string;
  /** Whole cents. */
  balance?: number;
  /** How many wait, in place of a balance. */
  count?: number;
  /** `total` is everything together, `section` a heading, `account` one account, `nested` one inside a group. */
  level?: 'total' | 'section' | 'account' | 'nested';
  href?: string;
  isCurrent?: boolean;
  /** The bank connection. Without one the account is kept by hand. */
  bank?: 'linked' | 'syncing' | 'problem';
  /** Shows on hover and focus, as `Markdown`. */
  note?: ReactNode;
  /** For a group that folds. With `href` as well, the name is the link and the chevron a button of its own. */
  isOpen?: boolean;
  onToggle?: () => void;
};

const itemClass = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: space[12],
  width: '100%',
  fontSize: text.body,
  letterSpacing: 'normal',
  lineHeight: space[20],
  cursor: 'pointer',
  '&:hover': { color: color.ink },
  // The highlight reaches past the text, so names and balances stay on their edges.
  '&[aria-current]::before, &:has(> span > [aria-current])::before': {
    content: '""',
    position: 'absolute',
    zIndex: -1,
    inset: `0 -${space[12]}`,
    borderRadius: corner.nav,
    background: color.track,
  },
});
const levels = {
  total: css({ height: '32px', fontWeight: weight.medium }),
  section: css({
    height: '24px',
    marginTop: space[12],
    color: color.inkSoft,
    fontSize: text.small,
  }),
  account: css({ height: '32px', color: color.inkMid }),
  nested: css({
    height: '32px',
    paddingLeft: space[16],
    color: color.inkMid,
  }),
};
const nameClass = css({
  display: 'flex',
  flex: 1,
  alignItems: 'center',
  gap: space[8],
  minWidth: 0,
});
const nameTextClass = css(truncate);
// The whole row follows the link, apart from the chevron.
const nameLinkClass = css(truncate, {
  '&::after': { content: '""', position: 'absolute', inset: 0 },
});
const foldClass = css({
  position: 'relative',
  zIndex: 1,
  display: 'grid',
  placeItems: 'center',
  width: space[24],
  height: space[24],
  marginInline: `-${space[4]}`,
  borderRadius: corner.full,
  cursor: 'pointer',
  '&[data-hovered]': { background: color.fill },
  [media.hover]: {
    '&[aria-expanded="true"]:not([data-focus-visible])': { opacity: 0 },
    '*:hover > * > &&': { opacity: 1 },
  },
});
const collapsedClass = css({
  '&&': { justifyContent: 'center', fontSize: text.small },
});
const bankClass = css({ color: color.inkSoft });
const problemClass = css({ color: color.negative });

const bankIcons = {
  linked: 'bank',
  syncing: 'sync',
  problem: 'alert',
} as const;

/** An account, a group of accounts or a total in the list of accounts, with its balance. */
export function AccountItem({
  name,
  balance,
  count,
  level = 'account',
  href,
  isCurrent = false,
  bank,
  note,
  isOpen,
  onToggle,
}: AccountItemProps) {
  const { t } = useTranslation();
  const bankLabels = {
    linked: t('Linked to a bank'),
    syncing: t('Syncing'),
    problem: t('Needs attention'),
  };
  const isCollapsed = useContext(IsCollapsedContext);
  const hasOwnFold = href !== undefined && onToggle !== undefined;
  const className = `${itemClass} ${levels[level]} ${isCollapsed ? collapsedClass : ''}`;
  const link = {
    href,
    'aria-current': isCurrent ? ('page' as const) : undefined,
    'data-total': level === 'total' || undefined,
  };
  const chevron = onToggle && (
    <Icon name="chevron-down" size={16} turn={isOpen ? 'none' : 'left'} />
  );
  const content = isCollapsed ? (
    name
  ) : (
    <>
      <span className={nameClass}>
        {hasOwnFold ? (
          <>
            <Link className={nameLinkClass} {...link}>
              {name}
            </Link>
            <Button
              className={foldClass}
              aria-label={t('Accounts in {{name}}', { name })}
              aria-expanded={isOpen}
              onPress={onToggle}
            >
              {chevron}
            </Button>
          </>
        ) : (
          <>
            <span className={nameTextClass} onPointerEnter={showWhenCut}>
              {name}
            </span>
            {chevron}
          </>
        )}
        {bank && (
          <span className={bank === 'problem' ? problemClass : bankClass}>
            <VisuallyHidden>{bankLabels[bank]}</VisuallyHidden>
            <Icon name={bankIcons[bank]} size={14} />
          </span>
        )}
      </span>
      {count !== undefined && <Badge look="count">{count}</Badge>}
      {balance !== undefined && (
        <Amount
          value={balance}
          fraction="hide"
          size={level === 'section' ? 'small' : 'body'}
          weight={level === 'total' ? 'medium' : 'regular'}
        />
      )}
    </>
  );
  if (hasOwnFold && !isCollapsed) {
    return (
      <div
        className={className}
        data-moves="row"
        data-mark={isCurrent || undefined}
      >
        {content}
      </div>
    );
  }
  const item =
    href === undefined ? (
      <Button
        className={className}
        data-moves="row"
        aria-expanded={isOpen}
        onPress={onToggle}
      >
        {content}
      </Button>
    ) : (
      <Link
        className={className}
        data-moves="row"
        data-mark={isCurrent || undefined}
        {...link}
      >
        {content}
      </Link>
    );
  return note === undefined ? (
    item
  ) : (
    <TooltipTrigger delay={400} closeDelay={0}>
      {item}
      <TooltipBubble text={note} placement="end" />
    </TooltipTrigger>
  );
}
