import { css } from '@emotion/css';

import { CustomReportView } from '../custom/CustomReportView';
import { ReportCardView } from '../kinds/ReportCardView';

import { FilteredMark } from './FilteredMark';
import type { DashboardCards } from './useDashboardCards';
import { widgetFilters } from './widgetFilters';
import { WidgetMenu } from './WidgetMenu';

import type { CustomReport, DashboardWidget } from '@/data';
import { Card, CardHeader, theme } from '@/design-system';

type WidgetCardProps = {
  widget: DashboardWidget;
  /** The saved report that the card shows. */
  report: CustomReport | undefined;
  name: string;
  href: string;
  cards: DashboardCards;
  onRename: () => void;
};

const contentClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: theme.space[16],
  minHeight: 0,
});

/** Less than half of a dashboard. */
const NARROW = 6;

/** One card of a dashboard. */
export function WidgetCard({
  widget,
  report,
  name,
  href,
  cards,
  onRename,
}: WidgetCardProps) {
  const isNarrow = widget.width < NARROW;
  return (
    <Card isStretched>
      <CardHeader
        look="plain"
        title={name}
        href={href}
        actions={
          <>
            <FilteredMark
              conditions={widgetFilters(widget, report)}
              href={href}
            />
            <WidgetMenu
              widget={widget}
              name={name}
              href={href}
              cards={cards}
              onRename={widget.type === 'markdown-card' ? undefined : onRename}
            />
          </>
        }
      />
      <div className={contentClass}>
        {widget.type !== 'custom-report' ? (
          <ReportCardView widget={widget} isNarrow={isNarrow} />
        ) : (
          report && (
            <CustomReportView report={report} size="card" isNarrow={isNarrow} />
          )
        )}
      </div>
    </Card>
  );
}
