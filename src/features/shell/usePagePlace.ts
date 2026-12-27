import { useLocation } from 'react-router';

import { sidebarPageIds } from './sidebar/sidebarPages';

const sections: readonly string[] = [
  ...sidebarPageIds,
  'settings',
  'accounts',
  'import',
  'more',
];
/** The pages of the bar at the bottom of a phone. */
const tabs = ['/budget', '/accounts', '/reports', '/more'];

/** Where the open page lies among the others, so it comes in from the right side. */
export function usePagePlace(): { id: string; order: number; depth: number } {
  const { pathname } = useLocation();
  const [, section = '', part, ...rest] = pathname.split('/');
  const isReport = part === 'view' || part === 'custom';
  const isDashboard = section === 'reports' && !isReport;
  const steps = (part === undefined ? 0 : 1) + (rest.length > 0 ? 1 : 0);
  const isTab = tabs.includes(pathname) || isDashboard;
  // Tabs lie in the order of the bar, which is not the one of the sidebar.
  const place = isTab ? tabs.indexOf(`/${section}`) : sections.indexOf(section);
  return {
    id: pathname,
    order: place + steps / 10,
    depth: isTab ? 0 : 1,
  };
}
