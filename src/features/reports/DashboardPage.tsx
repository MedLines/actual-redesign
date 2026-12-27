import { useParams } from 'react-router';

import { Dashboard } from './dashboard/Dashboard';
import { Overview } from './overview/Overview';
import { LoadingReport } from './shared/LoadingReport';
import { MissingReport } from './shared/MissingReport';

import { useDashboardPages } from '@/data';

/** The reports: the overview, or one of the dashboards someone made. */
export function DashboardPage() {
  const { dashboardId } = useParams();
  const { data: pages } = useDashboardPages();
  if (dashboardId === undefined) return <Overview />;
  if (!pages) return <LoadingReport />;
  const page = pages.find(({ id }) => id === dashboardId);
  return page ? <Dashboard key={page.id} page={page} /> : <MissingReport />;
}
