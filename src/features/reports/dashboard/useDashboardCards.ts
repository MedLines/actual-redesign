import { useTranslation } from 'react-i18next';

import { defaultMeta } from '../kinds/defaultMeta';
import { useMonthlySaving } from '../kinds/useMonthlySaving';
import { useReportTitles } from '../kinds/useReportTitles';

import { cardSizes } from './cardSizes';
import {
  type Area,
  arrange,
  type ArrangeStep,
  flow,
  inReadingOrder,
  settle,
} from './layout';

import {
  type DashboardWidget,
  type DashboardWidgetUpdate,
  type NewDashboardWidget,
  useBatch,
  useDashboardActions,
  useDates,
} from '@/data';
import { useUndoToast } from '@/features/shared';
import type { ReportKind } from '@/navigation';

/** Everything that can be done with the cards of one dashboard. */
export function useDashboardCards(
  dashboardId: string,
  widgets: readonly DashboardWidget[],
) {
  const { t } = useTranslation();
  const { today } = useDates();
  const monthlySaving = useMonthlySaving() ?? 0;
  const { kindTitles } = useReportTitles();
  const { batchBudgetUpdates } = useBatch();
  const actions = useDashboardActions();
  const tell = useUndoToast();

  /** Tells what happened only when a card ends up somewhere else. */
  const save = async (areas: readonly Area[], doneText?: string) => {
    const changed = areas.filter(area => {
      const now = widgets.find(({ id }) => id === area.id);
      return (
        !now ||
        now.x !== area.x ||
        now.y !== area.y ||
        now.width !== area.width ||
        now.height !== area.height
      );
    });
    if (changed.length === 0) return;
    await actions.updateDashboard(
      changed.map(({ id, x, y, width, height }): DashboardWidgetUpdate => ({
        id,
        x,
        y,
        width,
        height,
      })),
    );
    if (doneText) tell(doneText);
  };

  /** Adds a card in the first place it fits. */
  const place = (
    widget: Pick<NewDashboardWidget, 'type' | 'meta'>,
    size = cardSizes[widget.type],
  ) => {
    const area = flow([
      ...inReadingOrder(widgets),
      { id: '', x: 0, y: 0, ...size },
    ]).at(-1);
    return actions.addDashboardWidget({
      ...widget,
      ...size,
      x: area?.x ?? 0,
      y: area?.y ?? 0,
      dashboard_page_id: dashboardId,
    } as NewDashboardWidget);
  };

  return {
    addReport: async (kind: ReportKind) => {
      const id = await place({
        type: `${kind}-card`,
        meta: defaultMeta(today, monthlySaving)[kind],
      } as Pick<NewDashboardWidget, 'type' | 'meta'>);
      tell(t('{{name}} is added', { name: kindTitles[kind] }));
      return id;
    },
    addCustomReport: async (report: { id: string; name: string }) => {
      await place({ type: 'custom-report', meta: { id: report.id } });
      tell(t('{{name}} is added', { name: report.name }));
    },
    duplicate: async (widget: DashboardWidget, name: string) => {
      await batchBudgetUpdates(async () => {
        const id = await place(widget, widget);
        const copy = { ...widget, id };
        await save(
          flow(
            inReadingOrder(widgets).flatMap(other =>
              other.id === widget.id ? [other, copy] : [other],
            ),
          ),
        );
      });
      tell(t('{{name}} is duplicated', { name }));
    },
    remove: async (id: string, name: string) => {
      await actions.removeDashboardWidget(id);
      tell(t('{{name}} is removed', { name }));
    },
    copyTo: async (id: string, target: { id: string; name: string }) => {
      await actions.copyDashboardWidget(id, target.id);
      tell(t('Copied to {{name}}', { name: target.name }));
    },
    move: async (id: string, area: Pick<Area, 'x' | 'y'>) => {
      const moved = widgets.map(widget =>
        widget.id === id ? { ...widget, ...area } : widget,
      );
      await save(settle(moved, id), t('Cards are rearranged'));
    },
    resize: async (id: string, size: Pick<Area, 'width' | 'height'>) => {
      const resized = widgets.map(widget =>
        widget.id === id ? { ...widget, ...size } : widget,
      );
      await save(settle(resized, id), t('Card resized'));
    },
    canArrange: (id: string, step: ArrangeStep) =>
      arrange(widgets, id, step) !== null,
    arrange: async (id: string, step: ArrangeStep) => {
      const areas = arrange(widgets, id, step);
      if (!areas) return;
      await save(
        areas,
        step === 'back' || step === 'forward'
          ? t('Cards are rearranged')
          : t('Card resized'),
      );
    },
  };
}

export type DashboardCards = ReturnType<typeof useDashboardCards>;
