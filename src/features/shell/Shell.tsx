import { Navigate } from 'react-router';

import { OpenBudget } from './OpenBudget';
import { BudgetProblemPage } from './status/BudgetProblemPage';

import { useBudgetFiles, useCurrentBudget } from '@/data';
import { paths } from '@/navigation';

/** Shows the open budget, or leads to where one can be opened. */
export function Shell() {
  const budget = useCurrentBudget();
  const { data: files } = useBudgetFiles();
  if (budget.isError) return <BudgetProblemPage />;
  if (budget.data === null && files) {
    return (
      <Navigate
        to={files.length > 0 ? paths.files() : paths.welcome()}
        replace
      />
    );
  }
  return budget.data ? <OpenBudget /> : null;
}
