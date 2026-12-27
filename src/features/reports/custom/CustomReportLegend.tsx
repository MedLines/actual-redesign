import type { ReportPart } from './useCustomReportParts';

import { ChartLegend } from '@/design-system';

/** What each colour in the chart of a report stands for. */
export function CustomReportLegend({
  parts,
}: {
  parts: readonly ReportPart[];
}) {
  return (
    <ChartLegend
      items={parts.map(({ id, label, hue, shade }) => ({
        id,
        label,
        hue,
        shade,
      }))}
    />
  );
}
