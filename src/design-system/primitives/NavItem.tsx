import { useContext, type ReactNode } from 'react';
import { Button, Link, TooltipTrigger } from 'react-aria-components';

import { css } from '@emotion/css';

import { IsCollapsedContext } from '../internal/sidebarContext';
import { truncate } from '../internal/styles';
import { TooltipBubble } from '../internal/TooltipBubble';
import { motion } from '../motion';
import { theme } from '../theme';

import { Icon, type IconName } from './Icon';
import { VisuallyHidden } from './VisuallyHidden';

const { color, corner, space, text, weight } = theme;

type NavItemProps = {
  children: string;
  icon: IconName;
  /** The page it opens. Without one it does something, such as adding an account, and is quieter. */
  href?: string;
  /** The page that is open. */
  isCurrent?: boolean;
  /** A `Badge` with `look="count"`. */
  end?: ReactNode;
  onPress?: () => void;
};

const itemClass = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: space[12],
  height: '40px',
  marginBottom: space[4],
  padding: `0 ${space[12]}`,
  borderRadius: corner.nav,
  color: color.inkDim,
  fontSize: text.body,
  fontWeight: weight.medium,
  letterSpacing: 'normal',
  ...motion.tint,
  '&[data-hovered]': { color: color.ink },
  '&[aria-current]': { color: color.ink },
  // Of its own, so it can slide to the next page.
  '&[aria-current]::before': {
    content: '""',
    position: 'absolute',
    zIndex: -1,
    inset: 0,
    borderRadius: corner.nav,
    background: color.track,
  },
});
// It stands among the accounts, on the line of the page names.
const actionClass = css({
  width: `calc(100% + ${space[24]})`,
  margin: `${space[4]} -${space[12]} 0`,
  fontWeight: weight.regular,
  cursor: 'pointer',
});
const iconClass = css({
  display: 'grid',
  flex: 'none',
  placeItems: 'center',
  width: '19px',
});
const collapsedClass = css({
  '&&': {
    position: 'relative',
    justifyContent: 'center',
    height: '44px',
    padding: 0,
  },
});
// The count sits on the corner of the icon.
const collapsedEndClass = css({
  position: 'absolute',
  top: '2px',
  right: '4px',
});
const labelClass = css({ ...truncate, flex: 1 });

/** One page in the sidebar, or something to do there. An account has its own part, `AccountItem`. */
export function NavItem({
  children,
  icon,
  href,
  isCurrent = false,
  end,
  onPress,
}: NavItemProps) {
  const isCollapsed = useContext(IsCollapsedContext);
  const isAction = href === undefined;
  const className = `${itemClass} ${isAction ? actionClass : ''} ${isCollapsed ? collapsedClass : ''}`;
  const content = isCollapsed ? (
    <>
      <Icon name={icon} size={19} />
      <VisuallyHidden>{children}</VisuallyHidden>
      {end && <span className={collapsedEndClass}>{end}</span>}
    </>
  ) : (
    <>
      <span className={iconClass}>
        <Icon name={icon} size={isAction ? 16 : 19} />
      </span>
      <span className={labelClass}>{children}</span>
      {end}
    </>
  );
  const item = isAction ? (
    <Button className={className} data-moves="row" onPress={onPress}>
      {content}
    </Button>
  ) : (
    <Link
      className={className}
      data-moves="row"
      href={href}
      aria-current={isCurrent ? 'page' : undefined}
      data-mark={isCurrent || undefined}
    >
      {content}
    </Link>
  );
  return isCollapsed ? (
    <TooltipTrigger delay={400} closeDelay={0}>
      {item}
      <TooltipBubble text={children} placement="end" />
    </TooltipTrigger>
  ) : (
    item
  );
}
