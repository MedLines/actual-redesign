import { LoadingReport } from '../shared/LoadingReport';
import { MissingReport } from '../shared/MissingReport';
import { useAddressSettings } from '../shared/useAddressSettings';

import { ReportBody } from './ReportBody';
import { kindOf } from './reportKinds';
import { useReportTitles } from './useReportTitles';

import {
  type DashboardWidgetUpdate,
  useDashboardActions,
  useDashboardWidgets,
  useIsReadOnly,
} from '@/data';
import { paths } from '@/navigation';

const noMeta = {};

/**
 * The report of a card. What changes here changes on the card. In a budget that
 * cannot be changed it stays in the address.
 */
export function WidgetReport({ id }: { id: string }) {
  const { data: widgets } = useDashboardWidgets();
  const { updateDashboardWidget } = useDashboardActions();
  const { titleOf, kindTerms } = useReportTitles();
  const isReadOnly = useIsReadOnly();
  const widget = widgets?.find(candidate => candidate.id === id);
  const unsaved = useAddressSettings<object>(
    'settings',
    widget?.meta ?? noMeta,
  );
  if (!widgets) return <LoadingReport />;

  if (!widget || widget.type === 'custom-report') return <MissingReport />;
  return (
    <ReportBody
      kind={kindOf(widget)}
      meta={isReadOnly ? unsaved.settings : (widget.meta ?? noMeta)}
      onChange={changes => {
        if (isReadOnly) {
          unsaved.change(changes);
          return;
        }
        void updateDashboardWidget({
          id,
          meta: { ...widget.meta, ...changes },
        } as DashboardWidgetUpdate);
      }}
      frame={{
        title: titleOf(widget),
        term: kindTerms[kindOf(widget)],
        backHref: paths.reports(widget.dashboard_page_id),
      }}
    />
  );
}
