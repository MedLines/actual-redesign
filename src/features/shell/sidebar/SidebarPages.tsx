import { useLocation } from 'react-router';

import { pageLinks } from './sidebarPages';
import { usePageNames } from './usePageNames';
import { useSidebarPages } from './useSidebarPages';

import { NavItem } from '@/design-system';

/** The pages of the budget. A page that is switched off shows while it is open. */
export function SidebarPages() {
  const { pathname } = useLocation();
  const { pages } = useSidebarPages();
  const names = usePageNames();
  const isOpen = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const shown = pages
    .filter(({ id, hidden }) => !hidden || isOpen(pageLinks[id].href))
    .map(({ id }) => id);

  return [...shown, 'settings' as const].map(id => {
    const { icon, href } = pageLinks[id];
    return (
      <NavItem key={id} icon={icon} href={href} isCurrent={isOpen(href)}>
        {names[id]}
      </NavItem>
    );
  });
}
