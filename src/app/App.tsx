import { I18nextProvider } from 'react-i18next';
import { createBrowserRouter, RouterProvider } from 'react-router';

import { openBudgetSource } from './openBudgetSource';
import { routes } from './routes';
import { translations } from './translations';

import { BudgetSourceProvider } from '@/data';

const source = openBudgetSource(window.location.search);
const router = createBrowserRouter(routes);

export function App() {
  return (
    <I18nextProvider i18n={translations}>
      <BudgetSourceProvider source={source}>
        {/* As a transition a page would be drawn in small slices, and shows much later. */}
        <RouterProvider router={router} useTransitions={false} />
      </BudgetSourceProvider>
    </I18nextProvider>
  );
}
