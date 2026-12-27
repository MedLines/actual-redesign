import { budgetDialogs } from '../shared/budgetDialogs';

import { AssignDialog } from './AssignDialog';
import { CategoryDialogHost } from './CategoryDialogHost';
import { CategoryTransactionsDialog } from './CategoryTransactionsDialog';
import { CoverDialog } from './CoverDialog';
import { DeleteDialogHost } from './DeleteDialogHost';
import { MonthDialogHost } from './MonthDialogHost';
import { MoveToGroupDialog } from './MoveToGroupDialog';
import { NameDialogs } from './NameDialogs';
import { OverspentDialog } from './OverspentDialog';
import { TakeBackDialog } from './TakeBackDialog';
import { TransferDialog } from './TransferDialog';

/** Every dialog of the budget. The address says which one is open. */
export function BudgetDialogs() {
  return (
    <>
      <MonthDialogHost name={budgetDialogs.assign}>
        {props => <AssignDialog {...props} />}
      </MonthDialogHost>
      <MonthDialogHost name={budgetDialogs.takeBack}>
        {props => <TakeBackDialog {...props} />}
      </MonthDialogHost>
      <CategoryDialogHost name={budgetDialogs.cover}>
        {props => <CoverDialog {...props} />}
      </CategoryDialogHost>
      <CategoryDialogHost name={budgetDialogs.transfer}>
        {props => <TransferDialog {...props} />}
      </CategoryDialogHost>
      <OverspentDialog />
      <CategoryTransactionsDialog />
      <NameDialogs />
      <DeleteDialogHost />
      <MoveToGroupDialog />
    </>
  );
}
