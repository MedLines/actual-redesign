import { useTranslation } from 'react-i18next';

import { kindOf } from '../kinds/reportKinds';
import { useReportTitles } from '../kinds/useReportTitles';

import { customReportPath } from './customReportPath';
import { inReadingOrder } from './layout';
import type { DashboardCards } from './useDashboardCards';
import { WidgetCard } from './WidgetCard';

import { type CustomReport, type DashboardWidget, useIsReadOnly } from '@/data';
import { CardGrid } from '@/design-system';
import { paths, useDialog } from '@/navigation';

type DashboardGridProps = {
  widgets: readonly DashboardWidget[];
  reports: readonly CustomReport[];
  cards: DashboardCards;
};

/** The cards of a dashboard, where someone put them. */
export function DashboardGrid({ widgets, reports, cards }: DashboardGridProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { titleOf } = useReportTitles();
  const rename = useDialog('rename-card');
  return (
    <CardGrid
      items={inReadingOrder(widgets).map(widget => {
        const { id, x, y, width, height } = widget;
        const isOwn = widget.type === 'custom-report';
        const report = isOwn
          ? reports.find(candidate => candidate.id === widget.meta.id)
          : undefined;
        const name = isOwn
          ? (report?.name ?? t('Deleted report'))
          : titleOf(widget);
        return {
          id,
          x,
          y,
          width,
          height,
          label: name,
          content: (
            <WidgetCard
              widget={widget}
              report={report}
              name={name}
              href={
                isOwn
                  ? customReportPath(widget.meta.id, widget.dashboard_page_id)
                  : paths.report(kindOf(widget), id)
              }
              cards={cards}
              onRename={() => rename.open(id)}
            />
          ),
        };
      })}
      onMove={
        isReadOnly ? undefined : (id, place) => void cards.move(id, place)
      }
      onResize={
        isReadOnly ? undefined : (id, size) => void cards.resize(id, size)
      }
    />
  );
}
