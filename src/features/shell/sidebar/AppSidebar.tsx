import { useTranslation } from 'react-i18next';

import { AccountList } from '../accounts/AccountList';

import { BudgetMenuItems } from './BudgetMenuItems';
import { SidebarPages } from './SidebarPages';
import { SidebarTools } from './SidebarTools';

import {
  useCurrentBudget,
  useDevicePreferences,
  usePreferenceActions,
} from '@/data';
import { ResizablePanel, Sidebar } from '@/design-system';
import { SyncIcon, SyncState } from '@/features/sync';

/** The column beside every page of an open budget. */
export function AppSidebar() {
  const { t } = useTranslation();
  const { data: budget } = useCurrentBudget();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const isCollapsed = preferences?.sidebarCollapsed ?? false;
  return (
    <ResizablePanel
      label={t('Sidebar')}
      width={preferences?.sidebarWidth ?? undefined}
      isCollapsed={isCollapsed}
      onResize={width =>
        void setDevicePreferences({ sidebarWidth: width ?? null })
      }
    >
      <Sidebar
        title={budget?.name ?? t('Budget')}
        menu={<BudgetMenuItems />}
        tools={<SidebarTools />}
        pages={<SidebarPages />}
        accounts={<AccountList />}
        footer={<SyncState />}
        collapsedFooter={<SyncIcon />}
        isCollapsed={isCollapsed}
      />
    </ResizablePanel>
  );
}
