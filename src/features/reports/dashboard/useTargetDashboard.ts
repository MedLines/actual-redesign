import { useDashboardCards } from './useDashboardCards';

import { useDashboardPages, useDashboardWidgets } from '@/data';

/** The dashboard that new cards go to: the one someone came from, or the first. */
export function useTargetDashboard(id?: string | null) {
  const { data: pages = [] } = useDashboardPages();
  const page = pages.find(candidate => candidate.id === id) ?? pages[0];
  const { data: widgets = [] } = useDashboardWidgets(page?.id);
  const cards = useDashboardCards(page?.id ?? '', page ? widgets : []);
  return {
    page,
    cards,
    hasReport: (reportId: string) =>
      widgets.some(
        ({ type, meta }) => type === 'custom-report' && meta.id === reportId,
      ),
  };
}
