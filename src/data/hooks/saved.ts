import type {
  CustomReport,
  DashboardPage,
  DashboardWidget,
  TransactionFilter,
} from '../types';

import { useSourceQuery } from './BudgetSourceContext';
import type { SourceQuery } from './ReadCache';

export const filtersRead: SourceQuery<TransactionFilter[]> = {
  key: ['filters'],
  kinds: ['filters'],
  read: source => source.getFilters(),
};

const customReportsRead: SourceQuery<CustomReport[]> = {
  key: ['custom-reports'],
  kinds: ['reports'],
  read: source => source.getCustomReports(),
};

const dashboardPagesRead: SourceQuery<DashboardPage[]> = {
  key: ['dashboard-pages'],
  kinds: ['dashboards'],
  read: source => source.getDashboardPages(),
};

/** Saved filters. */
export function useFilters() {
  return useSourceQuery(filtersRead);
}

/** Saved custom reports. */
export function useCustomReports() {
  return useSourceQuery(customReportsRead);
}

export function useDashboardPages() {
  return useSourceQuery(dashboardPagesRead);
}

/** The cards of one dashboard, or of all of them. */
export function useDashboardWidgets(pageId?: string) {
  return useSourceQuery<DashboardWidget[]>({
    key: ['dashboard-widgets', pageId],
    kinds: ['dashboards'],
    read: source => source.getDashboardWidgets(pageId),
  });
}
