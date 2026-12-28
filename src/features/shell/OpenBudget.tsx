import { Outlet } from 'react-router';

import { AppBanner } from './AppBanner';
import { ShellDialogs } from './dialogs/ShellDialogs';
import { DesignerNote } from './note/DesignerNote';
import { PhoneTabs } from './phone/PhoneTabs';
import { useShellShortcuts } from './shortcuts/useShellShortcuts';
import { AppSidebar } from './sidebar/AppSidebar';
import { usePagePlace } from './usePagePlace';

import { useWarmUp } from '@/data';
import { AppFrame } from '@/design-system';
import { useSyncOnOpen } from '@/features/sync';

/** What stays on screen while the pages of an open budget change. */
export function OpenBudget() {
  useSyncOnOpen();
  useWarmUp();
  useShellShortcuts();
  const page = usePagePlace();
  return (
    <AppFrame
      sidebar={<AppSidebar />}
      tabBar={<PhoneTabs />}
      banner={<AppBanner />}
      page={page}
    >
      <Outlet />
      <ShellDialogs />
      <DesignerNote />
    </AppFrame>
  );
}
