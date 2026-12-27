import { useMemo } from 'react';

import {
  readSidebarPages,
  type SidebarPageChoice,
  type SidebarPageId,
} from './sidebarPages';

import { usePreferenceActions, usePreferences } from '@/data';

/** Which pages the sidebar shows, in what order, and which one opens first. */
export function useSidebarPages() {
  const { data: preferences, isSuccess } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const savedPages = preferences?.['sidebar-menu-items'];
  const savedStart = preferences?.['sidebar-start-page'];
  const pages = useMemo(() => readSidebarPages(savedPages), [savedPages]);
  const startPage: SidebarPageId =
    pages.find(({ id, hidden }) => id === savedStart && !hidden)?.id ??
    'budget';

  return {
    isLoaded: isSuccess,
    pages,
    startPage,
    isChanged: Boolean(savedPages ?? savedStart),
    savePages: (next: readonly SidebarPageChoice[]) =>
      setPreference('sidebar-menu-items', JSON.stringify(next)),
    saveStartPage: (id: SidebarPageId) =>
      setPreference('sidebar-start-page', id),
    /** Back to every page, in the order they come in. */
    resetPages: async () => {
      await setPreference('sidebar-menu-items', undefined);
      await setPreference('sidebar-start-page', undefined);
    },
  };
}
