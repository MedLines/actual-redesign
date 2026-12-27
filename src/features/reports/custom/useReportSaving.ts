import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { customReportPath } from '../dashboard/customReportPath';
import { useTargetDashboard } from '../dashboard/useTargetDashboard';

import { isSameName } from './freeName';
import { useReportDraft } from './useReportDraft';

import {
  type CustomReport,
  type NewCustomReport,
  useBatch,
  useCustomReportActions,
  usePending,
} from '@/data';
import { useUndoToast } from '@/features/shared';
import { paths } from '@/navigation';

/** Keeps, copies and deletes a report of your own, and puts it on a card. */
export function useReportSaving(
  saved: CustomReport | undefined,
  reports: readonly CustomReport[],
  dashboardId: string | null,
) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const tell = useUndoToast();
  const { createCustomReport, updateCustomReport, deleteCustomReport } =
    useCustomReportActions();
  const { batchBudgetUpdates } = useBatch();
  const target = useTargetDashboard(dashboardId);
  const draft = useReportDraft(saved, reports);
  const [nameError, setNameError] = useState<string>();
  const { report } = draft;

  /** The report with its name in order, or `null` when it cannot be saved. */
  const checked = (): NewCustomReport | null => {
    const name = report.name.trim();
    const isTaken = reports.some(
      other => other.id !== saved?.id && isSameName(other.name, name),
    );
    if (name === '' || isTaken) {
      setNameError(
        name === ''
          ? t('Type a name.')
          : t('There is already a report with that name.'),
      );
      return null;
    }
    return { ...report, name };
  };
  const open = (id: string) =>
    navigate(customReportPath(id, dashboardId ?? undefined), { replace: true });

  const create = async (next: NewCustomReport) => {
    await open(await createCustomReport(next));
    tell(t('{{name}} is saved', { name: next.name }));
  };
  const save = async () => {
    const next = checked();
    if (!next) return;
    if (!saved) return create(next);
    // `rowLimit` has to be there to be taken away.
    await updateCustomReport(saved.id, { ...next, rowLimit: next.rowLimit });
    draft.reset();
    tell(t('{{name}} is saved', { name: next.name }));
  };
  const addCard = async () => {
    if (saved) return target.cards.addCustomReport(saved);
    const next = checked();
    if (!next) return;
    let id = '';
    await batchBudgetUpdates(async () => {
      id = await createCustomReport(next);
      await target.cards.addCustomReport({ id, name: next.name });
    });
    await open(id);
  };
  const remove = async () => {
    if (!saved) return;
    await navigate(paths.reports(target.page?.id), { replace: true });
    await deleteCustomReport(saved.id);
    tell(t('{{name}} is deleted', { name: saved.name }));
  };

  return {
    ...draft,
    change: (changes: Partial<NewCustomReport>) => {
      if (changes.name !== undefined) setNameError(undefined);
      draft.change(changes);
    },
    nameError,
    dashboard: target.page,
    isOnCard: saved !== undefined && target.hasReport(saved.id),
    create,
    save: usePending(save),
    addCard: usePending(addCard),
    remove,
  };
}

export type ReportSaving = ReturnType<typeof useReportSaving>;
