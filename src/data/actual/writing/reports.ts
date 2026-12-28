import type { DashboardWidget, TransactionFilter } from '../../types';

import { compareRows } from './compareRows';
import type { Change, Writes } from './writes';

type WidgetFields = Partial<Omit<DashboardWidget, 'meta'>> & {
  meta?: DashboardWidget['meta'];
};

/** Actual keeps what a summary shows as text. */
function toEngineWidget(
  { meta, ...fields }: WidgetFields,
  type: DashboardWidget['type'],
): object {
  if (meta === undefined) return fields;
  const isSummary = type === 'summary-card' && meta && 'content' in meta;
  return {
    ...fields,
    meta: isSummary ? { ...meta, content: JSON.stringify(meta.content) } : meta,
  };
}

async function writeWidgets({ send, before, after }: Change) {
  const { added, updated, deleted } = compareRows<DashboardWidget>(
    before.dashboardWidgets,
    after.dashboardWidgets,
  );
  const types = new Map(
    after.dashboardWidgets.map(({ id, type }) => [id, type] as const),
  );
  for (const widget of added) {
    await send(
      'dashboard-add-widget',
      toEngineWidget(widget, widget.type) as never,
    );
  }
  const fields = updated.map(widget =>
    toEngineWidget(
      widget as WidgetFields,
      types.get(widget.id) ?? 'custom-report',
    ),
  );
  const moved = fields.filter(widget => !('meta' in widget));
  if (moved.length > 0) await send('dashboard-update', moved as never);
  // The one for many skips settings that only lost something, such as a filter.
  for (const widget of fields.filter(widget => 'meta' in widget)) {
    await send('dashboard-update-widget', widget as never);
  }
  for (const { id } of deleted) await send('dashboard-remove-widget', id);
}

function toState({ id, name, conditions, conditionsOp }: TransactionFilter) {
  // Actual refuses a filter like one of these, and ours only refuses the name.
  return { state: { id, name, conditions, conditionsOp }, filters: [] };
}

const widgets = { run: writeWidgets, goesTogether: true };

export const reportWrites = {
  createDashboardPage: {
    waits: true,
    run: ({ send }, name) => send('dashboard-create', { name: name.trim() }),
  },
  renameDashboardPage: {
    run: async ({ send }, id, name) => {
      await send('dashboard-rename', { id, name: name.trim() });
    },
  },
  deleteDashboardPage: {
    run: async ({ send }, id) => {
      await send('dashboard-delete', id);
    },
  },
  moveDashboardPage: {
    run: async ({ send }, id, targetId) => {
      await send('dashboard-move', { id, targetId });
    },
  },
  resetDashboardPage: {
    waits: true,
    run: async ({ send }, id) => {
      await send('dashboard-reset', id);
    },
  },
  addDashboardWidget: widgets,
  updateDashboardWidget: widgets,
  updateDashboard: widgets,
  removeDashboardWidget: widgets,
  copyDashboardWidget: widgets,

  createCustomReport: {
    waits: true,
    run: ({ send }, report) => send('report/create', report as never),
  },
  updateCustomReport: {
    run: async ({ send, engine, before, after }, id) => {
      const { updated } = compareRows(before.reports, after.reports);
      const [fields] = updated;
      if (!fields) return;
      // It is saved whole, with what this app does not read.
      const saved = await engine.send('report/get', undefined);
      const report = saved.find(item => item.id === id);
      await send('report/update', { ...report, ...fields } as never);
    },
  },
  deleteCustomReport: {
    run: async (change, id) => {
      await change.send('report/delete', id);
      await writeWidgets(change);
    },
  },

  createFilter: {
    waits: true,
    hasNoStep: true,
    run: async ({ engine, before, after }) => {
      const [filter] = compareRows(before.filters, after.filters).added;
      return filter && engine.send('filter-create', toState(filter) as never);
    },
  },
  updateFilter: {
    hasNoStep: true,
    run: async ({ engine, after }, id) => {
      const filter = after.filters.find(item => item.id === id);
      if (filter) await engine.send('filter-update', toState(filter) as never);
    },
  },
  deleteFilter: {
    run: async ({ send }, id) => {
      await send('filter-delete', id);
    },
  },
} satisfies Writes;
