/** The accounts page also shows these groups of accounts. */
export type AccountScope =
  | 'onbudget'
  | 'offbudget'
  | 'closed'
  | 'uncategorized';

/** The names of the report cards, without `-card`. */
export type ReportKind =
  | 'net-worth'
  | 'cash-flow'
  | 'spending'
  | 'budget-analysis'
  | 'crossover'
  | 'summary'
  | 'calendar'
  | 'sankey'
  | 'age-of-money'
  | 'balance-forecast'
  | 'monte-carlo'
  | 'markdown';

const segment = encodeURIComponent;

function withQuery(
  path: string,
  query: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) params.set(name, value);
  }
  return params.size ? `${path}?${params}` : path;
}

/** The address of every page. Links use these and never a typed-out path. */
export const paths = {
  budget: (month?: string) => withQuery('/budget', { month }),
  accounts: () => '/accounts',
  allTransactions: () => '/accounts/all',
  account: (idOrScope: AccountScope | (string & {})) =>
    `/accounts/${segment(idOrScope)}`,
  transaction: (accountId: string, transactionId: string) =>
    withQuery(`/accounts/${segment(accountId)}`, {
      transaction: transactionId,
    }),
  schedules: () => '/schedules',
  payees: () => '/payees',
  rules: (payeeId?: string) => withQuery('/rules', { payee: payeeId }),
  tags: () => '/tags',
  reports: (dashboardId?: string) =>
    dashboardId ? `/reports/${segment(dashboardId)}` : '/reports',
  /** Without a widget it shows the report as it comes. */
  report: (kind: ReportKind, widgetId?: string) =>
    `/reports/view/${kind}${widgetId ? `/${segment(widgetId)}` : ''}`,
  customReport: (reportId?: string) =>
    `/reports/custom${reportId ? `/${segment(reportId)}` : ''}`,
  importTransactions: (accountId?: string) =>
    withQuery('/import', { account: accountId }),
  banks: () => '/bank-sync',
  settings: (section?: string) =>
    `/settings${section ? `#${segment(section)}` : ''}`,
  more: () => '/more',
  files: () => '/files',
  newBudget: () => '/files/new',
  welcome: () => '/welcome',
  server: () => '/server',
  login: () => '/login',
  changePassword: () => '/change-password',
};
