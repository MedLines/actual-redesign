import { paths } from '@/navigation';

/** The address of a report of your own, opened from a dashboard. */
export function customReportPath(reportId?: string, dashboardId?: string) {
  const path = paths.customReport(reportId);
  return dashboardId
    ? `${path}?${new URLSearchParams({ dashboard: dashboardId })}`
    : path;
}
