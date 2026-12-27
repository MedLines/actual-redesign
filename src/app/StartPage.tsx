import { Navigate } from 'react-router';

import { pageLinks, useSidebarPages } from '@/features/shell';

/** Opens the page that was chosen in the settings. */
export function StartPage() {
  const { isLoaded, startPage } = useSidebarPages();
  if (!isLoaded) return null;
  return <Navigate to={pageLinks[startPage].href} replace />;
}
