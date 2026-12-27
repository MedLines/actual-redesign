import { BudgetSourceError } from '../../BudgetSourceError';
import type {
  CustomReportSource,
  DashboardSource,
  FilterSource,
} from '../../source/reports';
import type { DashboardWidget, DashboardWidgetUpdate } from '../../types';
import {
  createId,
  findById,
  moveBefore,
  removeById,
  requireFreeName,
  updateById,
} from '../collections';
import type { DocumentStore } from '../DocumentStore';

import { defaultDashboard } from './defaultDashboard';

/** The type of a widget never changes, so its other fields still fit. */
function updateWidget(
  widgets: readonly DashboardWidget[],
  { id, ...fields }: DashboardWidgetUpdate,
): DashboardWidget[] {
  findById(widgets, id);
  return widgets.map(widget =>
    widget.id === id ? ({ ...widget, ...fields } as DashboardWidget) : widget,
  );
}

export function createDashboardSource(store: DocumentStore): DashboardSource {
  const changeWidgets = (
    change: (widgets: readonly DashboardWidget[]) => DashboardWidget[],
  ) =>
    store.update(document => ({
      ...document,
      dashboardWidgets: change(document.dashboardWidgets),
    }));

  return {
    async getDashboardPages() {
      return [...store.document.dashboardPages];
    },

    async createDashboardPage(name) {
      const id = createId();
      store.update(document => ({
        ...document,
        dashboardPages: [
          ...document.dashboardPages,
          { id, name: requireFreeName(name, [], 'dashboard') },
        ],
      }));
      return id;
    },

    async renameDashboardPage(id, name) {
      store.update(document => ({
        ...document,
        dashboardPages: updateById(document.dashboardPages, id, {
          name: requireFreeName(name, [], 'dashboard'),
        }),
      }));
    },

    async deleteDashboardPage(id) {
      if (store.document.dashboardPages.length === 1) {
        throw new BudgetSourceError(
          'invalid-value',
          'A budget keeps at least one dashboard',
        );
      }
      store.update(document => ({
        ...document,
        dashboardPages: removeById(document.dashboardPages, id),
        dashboardWidgets: document.dashboardWidgets.filter(
          ({ dashboard_page_id }) => dashboard_page_id !== id,
        ),
      }));
    },

    async moveDashboardPage(id, targetId) {
      store.update(document => ({
        ...document,
        dashboardPages: moveBefore(document.dashboardPages, id, targetId),
      }));
    },

    async resetDashboardPage(id) {
      findById(store.document.dashboardPages, id);
      changeWidgets(widgets => [
        ...widgets.filter(({ dashboard_page_id }) => dashboard_page_id !== id),
        ...defaultDashboard(id, store.today).map(widget => ({
          ...widget,
          id: createId(),
        })),
      ]);
    },

    async getDashboardWidgets(pageId) {
      return store.document.dashboardWidgets.filter(
        ({ dashboard_page_id }) =>
          pageId === undefined || dashboard_page_id === pageId,
      );
    },

    async addDashboardWidget(widget) {
      findById(store.document.dashboardPages, widget.dashboard_page_id);
      const id = createId();
      changeWidgets(widgets => [...widgets, { ...widget, id }]);
      return id;
    },

    async updateDashboardWidget(widget) {
      changeWidgets(widgets => updateWidget(widgets, widget));
    },

    async updateDashboard(changes) {
      changeWidgets(widgets => changes.reduce(updateWidget, [...widgets]));
    },

    async removeDashboardWidget(id) {
      changeWidgets(widgets => removeById(widgets, id));
    },

    async copyDashboardWidget(id, targetPageId) {
      findById(store.document.dashboardPages, targetPageId);
      const widget = findById(store.document.dashboardWidgets, id);
      const copyId = createId();
      changeWidgets(widgets => {
        const below = widgets
          .filter(item => item.dashboard_page_id === targetPageId)
          .reduce((bottom, { y, height }) => Math.max(bottom, y + height), 0);
        return [
          ...widgets,
          {
            ...widget,
            id: copyId,
            dashboard_page_id: targetPageId,
            x: 0,
            y: below,
          },
        ];
      });
      return copyId;
    },
  };
}

export function createCustomReportSource(
  store: DocumentStore,
): CustomReportSource {
  return {
    async getCustomReports() {
      return [...store.document.reports];
    },

    async createCustomReport(report) {
      const id = createId();
      store.update(document => {
        const name = requireFreeName(report.name, document.reports, 'report');
        return {
          ...document,
          reports: [...document.reports, { ...report, id, name }],
        };
      });
      return id;
    },

    async updateCustomReport(id, fields) {
      store.update(document => {
        const others = document.reports.filter(report => report.id !== id);
        const name =
          fields.name === undefined
            ? {}
            : { name: requireFreeName(fields.name, others, 'report') };
        return {
          ...document,
          reports: updateById(document.reports, id, { ...fields, ...name }),
        };
      });
    },

    async deleteCustomReport(id) {
      store.update(document => ({
        ...document,
        reports: removeById(document.reports, id),
        dashboardWidgets: document.dashboardWidgets.filter(
          widget => widget.type !== 'custom-report' || widget.meta.id !== id,
        ),
      }));
    },
  };
}

export function createFilterSource(store: DocumentStore): FilterSource {
  return {
    async getFilters() {
      return [...store.document.filters];
    },

    async createFilter(filter) {
      const id = createId();
      store.update(document => {
        const name = requireFreeName(filter.name, document.filters, 'filter');
        return {
          ...document,
          filters: [...document.filters, { ...filter, id, name }],
        };
      });
      return id;
    },

    async updateFilter(id, fields) {
      store.update(document => {
        const others = document.filters.filter(filter => filter.id !== id);
        const name =
          fields.name === undefined
            ? {}
            : { name: requireFreeName(fields.name, others, 'filter') };
        return {
          ...document,
          filters: updateById(document.filters, id, { ...fields, ...name }),
        };
      });
    },

    async deleteFilter(id) {
      store.update(document => ({
        ...document,
        filters: removeById(document.filters, id),
      }));
    },
  };
}
