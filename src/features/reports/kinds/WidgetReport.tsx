import { LoadingReport } from '../shared/LoadingReport';
import { MissingReport } from '../shared/MissingReport';

import { ReportBody } from './ReportBody';
import { kindOf } from './reportKinds';
import { useReportTitles } from './useReportTitles';

import {
  type DashboardWidgetUpdate,
  useDashboardActions,
  useDashboardWidgets,
} from '@/data';
import { paths } from '@/navigation';

/** The report of a card. What changes here changes on the card. */
export function WidgetReport({ id }: { id: string }) {
  const { data: widgets } = useDashboardWidgets();
  const { updateDashboardWidget } = useDashboardActions();
  const { titleOf, kindTerms } = useReportTitles();
  if (!widgets) return <LoadingReport />;

  const widget = widgets.find(candidate => candidate.id === id);
  if (!widget || widget.type === 'custom-report') return <MissingReport />;
  return (
    <ReportBody
      kind={kindOf(widget)}
      meta={widget.meta ?? {}}
      onChange={changes =>
        void updateDashboardWidget({
          id,
          meta: { ...widget.meta, ...changes },
        } as DashboardWidgetUpdate)
      }
      frame={{
        title: titleOf(widget),
        term: kindTerms[kindOf(widget)],
        backHref: paths.reports(widget.dashboard_page_id),
      }}
    />
  );
}
