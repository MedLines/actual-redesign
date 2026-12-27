import type {
  CustomReport,
  DashboardPage,
  DashboardWidget,
  DashboardWidgetUpdate,
  NewCustomReport,
  NewDashboardWidget,
  NewTransactionFilter,
  TransactionFilter,
} from '../types';

export interface DashboardSource {
  getDashboardPages(): Promise<DashboardPage[]>;
  createDashboardPage(name: string): Promise<string>;
  renameDashboardPage(id: string, name: string): Promise<void>;
  deleteDashboardPage(id: string): Promise<void>;
  /** Back to the cards a new budget starts with. */
  resetDashboardPage(id: string): Promise<void>;
  getDashboardWidgets(pageId?: string): Promise<DashboardWidget[]>;
  addDashboardWidget(widget: NewDashboardWidget): Promise<string>;
  updateDashboardWidget(widget: DashboardWidgetUpdate): Promise<void>;
  /** Several widgets as one step, for moving and resizing. */
  updateDashboard(widgets: DashboardWidgetUpdate[]): Promise<void>;
  removeDashboardWidget(id: string): Promise<void>;
  copyDashboardWidget(id: string, targetPageId: string): Promise<string>;

  // Not in @actual-app/api yet

  /** Puts the page before `targetId`, or last when that is `null`. */
  moveDashboardPage(id: string, targetId: string | null): Promise<void>;
}

/**
 * Not in `@actual-app/api` yet. Names are unique. Otherwise a write is refused
 * with `duplicate-name`.
 */
export interface CustomReportSource {
  getCustomReports(): Promise<CustomReport[]>;
  createCustomReport(report: NewCustomReport): Promise<string>;
  updateCustomReport(
    id: string,
    fields: Partial<NewCustomReport>,
  ): Promise<void>;
  /** Takes its cards off the dashboards too. */
  deleteCustomReport(id: string): Promise<void>;
}

/** Not in `@actual-app/api` yet. */
export interface FilterSource {
  getFilters(): Promise<TransactionFilter[]>;
  createFilter(filter: NewTransactionFilter): Promise<string>;
  updateFilter(
    id: string,
    fields: Partial<NewTransactionFilter>,
  ): Promise<void>;
  deleteFilter(id: string): Promise<void>;
}
