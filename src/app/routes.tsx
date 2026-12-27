import type { RouteObject } from 'react-router';

import { Root } from './Root';
import { StartPage } from './StartPage';

import { CrashPage, LostPage, Shell } from '@/features/shell';

/** Each area loads when it is first opened. */
export const routes: RouteObject[] = [
  {
    element: <Root />,
    hydrateFallbackElement: <></>,
    errorElement: <CrashPage />,
    children: [
      {
        errorElement: <CrashPage />,
        children: [
          {
            element: <Shell />,
            children: [
              {
                errorElement: <CrashPage />,
                children: [
                  { index: true, element: <StartPage /> },
                  {
                    path: 'budget',
                    lazy: async () => ({
                      Component: (await import('@/features/budget')).BudgetPage,
                    }),
                  },
                  {
                    path: 'accounts',
                    lazy: async () => ({
                      Component: (await import('@/features/transactions'))
                        .AccountsPage,
                    }),
                  },
                  {
                    path: 'accounts/:accountId',
                    lazy: async () => ({
                      Component: (await import('@/features/transactions'))
                        .AccountPage,
                    }),
                  },
                  {
                    path: 'schedules',
                    lazy: async () => ({
                      Component: (await import('@/features/schedules'))
                        .SchedulesPage,
                    }),
                  },
                  {
                    path: 'payees',
                    lazy: async () => ({
                      Component: (await import('@/features/payees')).PayeesPage,
                    }),
                  },
                  {
                    path: 'rules',
                    lazy: async () => ({
                      Component: (await import('@/features/rules')).RulesPage,
                    }),
                  },
                  {
                    path: 'tags',
                    lazy: async () => ({
                      Component: (await import('@/features/tags')).TagsPage,
                    }),
                  },
                  {
                    path: 'reports/view/:kind/:widgetId?',
                    lazy: async () => ({
                      Component: (await import('@/features/reports'))
                        .ReportPage,
                    }),
                  },
                  {
                    path: 'reports/custom/:reportId?',
                    lazy: async () => ({
                      Component: (await import('@/features/reports'))
                        .CustomReportPage,
                    }),
                  },
                  {
                    path: 'reports/:dashboardId?',
                    lazy: async () => ({
                      Component: (await import('@/features/reports'))
                        .DashboardPage,
                    }),
                  },
                  {
                    path: 'import',
                    lazy: async () => ({
                      Component: (await import('@/features/import')).ImportPage,
                    }),
                  },
                  {
                    path: 'bank-sync',
                    lazy: async () => ({
                      Component: (await import('@/features/banks')).BanksPage,
                    }),
                  },
                  {
                    path: 'settings',
                    lazy: async () => ({
                      Component: (await import('@/features/settings'))
                        .SettingsPage,
                    }),
                  },
                  {
                    path: 'more',
                    lazy: async () => ({
                      Component: (await import('@/features/shell')).MorePage,
                    }),
                  },
                ],
              },
            ],
          },
          {
            path: 'files',
            lazy: async () => ({
              Component: (await import('@/features/files')).FilesPage,
            }),
          },
          {
            path: 'files/new',
            lazy: async () => ({
              Component: (await import('@/features/files')).NewBudgetPage,
            }),
          },
          {
            path: 'change-password',
            lazy: async () => ({
              Component: (await import('@/features/files')).ChangePasswordPage,
            }),
          },
          {
            path: 'welcome',
            lazy: async () => ({
              Component: (await import('@/features/files')).WelcomePage,
            }),
          },
          {
            path: 'server',
            lazy: async () => ({
              Component: (await import('@/features/files')).ServerPage,
            }),
          },
          {
            path: 'login',
            lazy: async () => ({
              Component: (await import('@/features/files')).LoginPage,
            }),
          },
          { path: '*', element: <LostPage /> },
        ],
      },
    ],
  },
];
