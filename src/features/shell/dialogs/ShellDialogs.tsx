import { ExportDialog } from '../fromActual/ExportDialog';
import { LeftToActual } from '../fromActual/LeftToActual';
import { TourDialog } from '../help/TourDialog';
import { SearchDialog } from '../search/SearchDialog';
import { ShortcutsDialog } from '../shortcuts/ShortcutsDialog';

import { AccountGroupNameDialog } from './AccountGroupNameDialog';
import { AddAccountDialog } from './AddAccountDialog';
import { DialogOnDemand } from './DialogOnDemand';
import { RenameBudgetDialog } from './RenameBudgetDialog';

import { NoteDialog } from '@/features/notes';
import { SyncDialogs } from '@/features/sync';
import {
  AccountDialogs,
  CategorizeDialog,
  TransactionDialog,
} from '@/features/transactions';

const loadRuleDialog = async () =>
  (await import('@/features/rules')).RuleDialog;
const loadScheduleDialog = async () =>
  (await import('@/features/schedules')).ScheduleDialog;

/** The dialogs that open over any page. Each reads the address by itself. */
export function ShellDialogs() {
  return (
    <>
      <LeftToActual />
      <TransactionDialog />
      <CategorizeDialog />
      <AccountDialogs />
      <DialogOnDemand name="schedule" load={loadScheduleDialog} />
      <DialogOnDemand name="rule" load={loadRuleDialog} />
      <NoteDialog />
      <AddAccountDialog />
      <AccountGroupNameDialog />
      <RenameBudgetDialog />
      <ExportDialog />
      <SearchDialog />
      <ShortcutsDialog />
      <SyncDialogs />
      <TourDialog />
    </>
  );
}
