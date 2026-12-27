import { toReportKind } from '../kinds/reportKinds';

import {
  type CustomReport,
  type DashboardWidget,
  defaultCustomReport,
  type NewCustomReport,
  type NewDashboardWidget,
} from '@/data';
import { addMonths, monthEnd, monthOf, monthStart } from '@/lib/months';

/** The file that Actual writes and reads, so dashboards can go both ways. */
type DashboardFile = { version: 1; widgets: unknown[] };

/** A card out of a file. A report of your own comes along in full. */
export type ImportedWidget =
  | { kind: 'card'; widget: NewDashboardWidget }
  | {
      kind: 'custom-report';
      place: Pick<NewDashboardWidget, 'x' | 'y' | 'width' | 'height'>;
      /** The report it was in the budget the file comes from. */
      reportId: string | null;
      report: NewCustomReport;
    };

export type ImportedDashboard = {
  widgets: ImportedWidget[];
  /** Cards of a kind that is not here. */
  skipped: number;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Actual keeps what a number shows as text inside its settings. */
function metaForFile({ type, meta }: DashboardWidget): unknown {
  return type === 'summary-card' && meta?.content
    ? { ...meta, content: JSON.stringify(meta.content) }
    : meta;
}

/** Actual has no word for these six months, so they become dates. */
function reportForFile(report: CustomReport, today: string): CustomReport {
  if (report.isDateStatic || report.dateRange !== '6 months') return report;
  const month = monthOf(today);
  return {
    ...report,
    dateRange: 'Last 6 months',
    isDateStatic: true,
    startDate: monthStart(addMonths(month, -5)),
    endDate: monthEnd(month),
  };
}

export function writeDashboard(
  widgets: readonly DashboardWidget[],
  reports: readonly CustomReport[],
  today: string,
): string {
  const file: DashboardFile = {
    version: 1,
    widgets: widgets.flatMap(widget => {
      const { type, x, y, width, height, meta } = widget;
      const place = { type, x, y, width, height };
      if (type !== 'custom-report') {
        return [{ ...place, meta: metaForFile(widget) }];
      }
      const report = reports.find(({ id }) => id === meta.id);
      return report ? [{ ...place, meta: reportForFile(report, today) }] : [];
    }),
  };
  return JSON.stringify(file, null, 2);
}

function readMeta(type: string, meta: unknown): unknown {
  if (!isRecord(meta)) return type === 'markdown-card' ? { content: '' } : null;
  return type === 'summary-card' && typeof meta.content === 'string'
    ? { ...meta, content: JSON.parse(meta.content) as unknown }
    : meta;
}

function readWidget(
  value: unknown,
  dashboardId: string,
): ImportedWidget | null {
  if (!isRecord(value) || typeof value.type !== 'string') {
    throw new Error('A card has no type');
  }
  const { type, x, y, width, height } = value;
  if (![x, y, width, height].every(Number.isInteger)) {
    throw new Error('A card has no place');
  }
  const place = { x, y, width, height } as Pick<
    NewDashboardWidget,
    'x' | 'y' | 'width' | 'height'
  >;
  if (type === 'custom-report') {
    if (!isRecord(value.meta)) throw new Error('A report is empty');
    const { id, metadata: _metadata, ...report } = value.meta;
    return {
      kind: 'custom-report',
      place,
      reportId: typeof id === 'string' ? id : null,
      report: {
        ...defaultCustomReport,
        dateRange: 'Last 6 months',
        ...report,
      } as NewCustomReport,
    };
  }
  if (!toReportKind(type.replace(/-card$/, ''))) return null;
  return {
    kind: 'card',
    widget: {
      ...place,
      type,
      dashboard_page_id: dashboardId,
      meta: readMeta(type, value.meta),
    } as NewDashboardWidget,
  };
}

/** Throws when the text is not a dashboard. */
export function readDashboard(
  text: string,
  dashboardId: string,
): ImportedDashboard {
  const file: unknown = JSON.parse(text);
  if (!isRecord(file) || file.version !== 1 || !Array.isArray(file.widgets)) {
    throw new Error('Not a dashboard');
  }
  const read = file.widgets.map(widget => readWidget(widget, dashboardId));
  const widgets = read.filter(widget => widget !== null);
  return { widgets, skipped: read.length - widgets.length };
}
