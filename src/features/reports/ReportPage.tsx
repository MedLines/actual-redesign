import { useParams } from 'react-router';

import { toReportKind } from './kinds/reportKinds';
import { StandaloneReport } from './kinds/StandaloneReport';
import { WidgetReport } from './kinds/WidgetReport';
import { MissingReport } from './shared/MissingReport';

/** One report: that of a card, or a kind of report as it comes. */
export function ReportPage() {
  const { kind: kindInAddress, widgetId } = useParams();
  const kind = toReportKind(kindInAddress);
  if (widgetId) return <WidgetReport key={widgetId} id={widgetId} />;
  return kind ? <StandaloneReport key={kind} kind={kind} /> : <MissingReport />;
}
