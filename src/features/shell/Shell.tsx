import { Navigate } from 'react-router';

import { OpenBudget } from './OpenBudget';
import { BudgetProblemPage } from './status/BudgetProblemPage';
import { OpeningPage } from './status/OpeningPage';

import { useBudgetFiles, useCurrentBudget, useIsReadOnly } from '@/data';
import { paths } from '@/navigation';

/** Shows the open budget, or leads to where one can be opened. */
export function Shell() {
  const budget = useCurrentBudget();
  const { data: files } = useBudgetFiles();
  const isReadOnly = useIsReadOnly();
  if (budget.isError) return <BudgetProblemPage error={budget.error} />;
  if (budget.data === null && files) {
    return (
      <Navigate
        to={files.length > 0 ? paths.files() : paths.welcome()}
        replace
      />
    );
  }
  if (budget.data) return <OpenBudget />;
  // The sample is there at once.
  return isReadOnly ? <OpeningPage /> : null;
}
