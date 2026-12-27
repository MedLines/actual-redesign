import type { ReactNode } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router';

import { CustomReportPage } from '../CustomReportPage';
import { DashboardPage } from '../DashboardPage';
import { ReportPage } from '../ReportPage';

import { LinkProvider } from '@/design-system';

function Address({ onChange }: { onChange: (address: string) => void }) {
  const { pathname, search } = useLocation();
  onChange(pathname + search);
  return null;
}

function AppLinks({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  return (
    <LinkProvider navigate={path => void navigate(path)}>
      {children}
    </LinkProvider>
  );
}

/** The pages of the reports under their addresses, and the address someone is at. */
export function testReports() {
  let address = '';
  const page = (
    <>
      <Address
        onChange={next => {
          address = next;
        }}
      />
      <AppLinks>
        <Routes>
          <Route
            path="/reports/custom/:reportId?"
            element={<CustomReportPage />}
          />
          <Route
            path="/reports/view/:kind/:widgetId?"
            element={<ReportPage />}
          />
          <Route path="/reports/:dashboardId?" element={<DashboardPage />} />
          <Route path="*" element={null} />
        </Routes>
      </AppLinks>
    </>
  );
  return { page, address: () => address };
}
