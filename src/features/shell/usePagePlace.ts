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
  const [, section = '', place, ...rest] = pathname.split('/');
  const isReport = place === 'view' || place === 'custom';
  const isDashboard = section === 'reports' && !isReport;
  const steps = (place === undefined ? 0 : 1) + (rest.length > 0 ? 1 : 0);
  return {
    id: pathname,
    order: sections.indexOf(section) + steps / 10,
    depth: tabs.includes(pathname) || isDashboard ? 0 : 1,
  };
}
