import type {
  CustomReport,
  DashboardWidget,
  ReportDateRange,
  ReportTagScope,
} from '../../types';
import type { EngineCondition, ReportRow, WidgetRow } from '../engineTypes';

import { readConditions } from './conditions';

const dateRanges: Record<ReportDateRange, true> = {
  'This week': true,
  'Last week': true,
  'This month': true,
  'Last month': true,
  'Current quarter': true,
  'Previous quarter': true,
  'Last 30 days': true,
  'Last 3 months': true,
  'Last 6 months': true,
  '6 months': true,
  'Last 12 months': true,
  'Year to date': true,
  'Last year': true,
  'Prior year to date': true,
  'All time': true,
};

function isDateRange(text: string | null): text is ReportDateRange {
  return text !== null && Object.hasOwn(dateRanges, text);
}

/** Follows `reportModel` in Actual's packages/loot-core/src/server/reports/app.ts. */
export function readReport(row: ReportRow): CustomReport {
  const { tagScope } = row.metadata ?? {};
  return {
    id: row.id,
    name: row.name ?? '',
    startDate: row.start_date,
    endDate: row.end_date,
    isDateStatic: Boolean(row.date_static),
    // Actual also shows a range it does not know as all time.
    dateRange: isDateRange(row.date_range) ? row.date_range : 'All time',
    tagScope: (tagScope as ReportTagScope | undefined) ?? { mode: 'all' },
    showEmpty: Boolean(row.show_empty),
    showOffBudget: Boolean(row.show_offbudget),
    showHiddenCategories: Boolean(row.show_hidden),
    includeCurrentInterval: Boolean(row.include_current),
    showUncategorized: Boolean(row.show_uncategorized),
    trimIntervals: Boolean(row.trim_intervals),
    showTrendLines: Boolean(row.show_trend_lines),
    conditions: readConditions(row.conditions),
    conditionsOp: row.conditions_op ?? 'and',
    ...({
      mode: row.mode,
      groupBy: row.group_by,
      interval: row.interval,
      balanceType: row.balance_type,
      sortBy: row.sort_by ?? 'desc',
      graphType: row.graph_type,
    } as Pick<
      CustomReport,
      'mode' | 'groupBy' | 'interval' | 'balanceType' | 'sortBy' | 'graphType'
    >),
  };
}

const widgetTypes: Record<DashboardWidget['type'], true> = {
  'net-worth-card': true,
  'cash-flow-card': true,
  'spending-card': true,
  'budget-analysis-card': true,
  'crossover-card': true,
  'summary-card': true,
  'calendar-card': true,
  'sankey-card': true,
  'age-of-money-card': true,
  'balance-forecast-card': true,
  'monte-carlo-card': true,
  'markdown-card': true,
  'custom-report': true,
};

/** Actual keeps what a summary shows as text. */
function readContent(content: unknown): unknown {
  if (typeof content !== 'string') return content;
  try {
    return JSON.parse(content);
  } catch {
    return undefined;
  }
}

function readMeta({ type, meta }: WidgetRow): WidgetRow['meta'] {
  if (!meta) return null;
  const { conditions } = meta;
  return {
    ...meta,
    ...(Array.isArray(conditions)
      ? { conditions: readConditions(conditions as EngineCondition[]) }
      : {}),
    ...(type === 'summary-card' ? { content: readContent(meta.content) } : {}),
  };
}

/** Leaves out the cards that this app has no report for. */
export function readWidgets(rows: readonly WidgetRow[]): DashboardWidget[] {
  return rows
    .filter(({ type }) => Object.hasOwn(widgetTypes, type))
    .map(row => {
      const { id, dashboard_page_id, type, x, y, width, height } = row;
      return {
        ...{ id, dashboard_page_id, type, x, y, width, height },
        meta: readMeta(row),
      } as DashboardWidget;
    });
}
