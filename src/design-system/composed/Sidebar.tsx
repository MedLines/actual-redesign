import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { IsCollapsedContext } from '../internal/sidebarContext';
import { CategoryIcon } from '../primitives/CategoryIcon';
import { Heading } from '../primitives/Heading';
import { Icon } from '../primitives/Icon';
import { Menu } from '../primitives/Menu';
import { PlainButton } from '../primitives/PlainButton';
import { theme } from '../theme';
import { useIsNarrow } from '../useMedia';

const { color, space } = theme;

type SidebarProps = {
  /** The name of the budget. */
  title: string;
  /** What you can do with the budget: rename, switch, close. */
  menu: ReactNode;
  /** Round buttons beside the name, `size="row"` and `look="quiet"`. */
  tools?: ReactNode;
  /** `NavItem`s. */
  pages: ReactNode;
  /** `AccountItem`s and a `NavItem` to add one. */
  accounts: ReactNode;
  /** Under the accounts, and in sight at the bottom when they are many: the state of the sync. */
  footer?: ReactNode;
  /** Shows icons only. In a window under 900 wide it always does. */
  isCollapsed?: boolean;
  /** Takes the place of the footer then: an `IconButton`. */
  collapsedFooter?: ReactNode;
};

const sidebarClass = css({
  isolation: 'isolate',
  display: 'flex',
  flexDirection: 'column',
  height: '100dvh',
  padding: `${space[20]} ${space[16]} 0`,
  overflow: 'hidden auto',
  // The soft edge at the bottom shows that there is more.
  scrollbarWidth: 'none',
  overscrollBehavior: 'contain',
  borderRight: `1px solid ${color.line}`,
  background: color.sidebar,
});
const topClass = css({
  display: 'flex',
  flex: 'none',
  alignItems: 'center',
  gap: space[2],
  height: '44px',
  marginBottom: space[12],
  paddingLeft: space[12],
});
const nameClass = css({
  display: 'flex',
  flex: 1,
  minWidth: 0,
  '& svg': { color: color.inkFaint },
});
const accountsClass = css({
  margin: `${space[12]} ${space[12]} 0`,
  padding: `${space[12]} 0`,
  borderTop: `1px solid ${color.line}`,
});
const footerClass = css({
  position: 'sticky',
  bottom: 0,
  flex: 'none',
  padding: `${space[12]} ${space[12]} ${space[20]}`,
  background: `linear-gradient(transparent, ${color.sidebar} 12px)`,
});

const collapsedClass = css({ '&&': { paddingInline: space[8] } });
const collapsedTopClass = css({
  display: 'grid',
  flex: 'none',
  justifyItems: 'center',
  gap: space[2],
  marginBottom: space[8],
  '& > *': {
    display: 'grid',
    placeItems: 'center',
    width: '44px',
    height: '44px',
  },
});
// Only the total has room, as a word.
const collapsedAccountsClass = css({
  '&&': { marginInline: 0, textAlign: 'center' },
  '& :not(:has([data-total]), [data-total], [data-total] *)': {
    display: 'none',
  },
});
const collapsedFooterClass = css({
  '&&': { display: 'grid', justifyItems: 'center', paddingInline: 0 },
});

/** The column at the side of a wide window: the budget, its pages and its accounts. */
export function Sidebar({
  title,
  menu,
  tools,
  pages,
  accounts,
  footer,
  isCollapsed: isCollapsedByChoice = false,
  collapsedFooter,
}: SidebarProps) {
  const { t } = useTranslation();
  const isNarrow = useIsNarrow();
  const isCollapsed = isCollapsedByChoice || isNarrow;
  const shownFooter = isCollapsed ? collapsedFooter : footer;
  return (
    <IsCollapsedContext value={isCollapsed}>
      <div
        className={`${sidebarClass} ${isCollapsed ? collapsedClass : ''}`}
        data-marks="pages"
      >
        <div className={isCollapsed ? collapsedTopClass : topClass}>
          <div className={isCollapsed ? undefined : nameClass}>
            <Menu
              label={title}
              align="start"
              trigger={
                isCollapsed ? (
                  <PlainButton label={title}>
                    <CategoryIcon hue="gray" name={title} size={32} />
                  </PlainButton>
                ) : (
                  <PlainButton>
                    <Heading level={2}>{title}</Heading>
                    <Icon name="chevrons-up-down" size={14} />
                  </PlainButton>
                )
              }
            >
              {menu}
            </Menu>
          </div>
          {tools}
        </div>
        <nav aria-label={t('Pages')}>{pages}</nav>
        <nav
          aria-label={t('Accounts')}
          data-moves="block"
          className={`${accountsClass} ${isCollapsed ? collapsedAccountsClass : ''}`}
        >
          {accounts}
        </nav>
        {shownFooter && (
          <div
            data-moves="block"
            className={`${footerClass} ${isCollapsed ? collapsedFooterClass : ''}`}
          >
            {shownFooter}
          </div>
        )}
      </div>
    </IsCollapsedContext>
  );
}
