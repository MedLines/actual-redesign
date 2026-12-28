import { useTranslation } from 'react-i18next';

import { freeName } from '../custom/freeName';

import {
  type ImportedWidget,
  readDashboard,
  writeDashboard,
} from './dashboardFile';

import {
  type CustomReport,
  type DashboardPage,
  type DashboardWidget,
  type NewDashboardWidget,
  useBatch,
  useCustomReportActions,
  useDashboardActions,
  useDates,
} from '@/data';
import { toast } from '@/design-system';
import { useUndoToast } from '@/features/shared';
import { saveTextFile } from '@/lib/saveTextFile';

type ImportedReport = Extract<ImportedWidget, { kind: 'custom-report' }>;

async function readFile(file: File, dashboardId: string) {
  try {
    return readDashboard(await file.text(), dashboardId);
  } catch {
    return null;
  }
}

/** Saves a dashboard as a file, and puts the cards of a file in its place. */
export function useDashboardFile(
  page: DashboardPage,
  widgets: readonly DashboardWidget[],
  reports: readonly CustomReport[],
) {
  const { t } = useTranslation();
  const { today } = useDates();
  const tell = useUndoToast();
  const { batchBudgetUpdates } = useBatch();
  const { addDashboardWidget, removeDashboardWidget } = useDashboardActions();
  const { createCustomReport, updateCustomReport } = useCustomReportActions();

  /** A report that is already here takes the settings of the file, as in Actual. */
  const saveReport = async (
    { reportId, report }: ImportedReport,
    takenNames: string[],
  ) => {
    const isHere = reports.some(({ id }) => id === reportId);
    const others = reports.filter(({ id }) => id !== reportId);
    const name = freeName(report.name, [
      ...others.map(other => other.name),
      ...takenNames,
    ]);
    if (reportId && isHere) {
      await updateCustomReport(reportId, { ...report, name });
      return { id: reportId, name };
    }
    return { id: await createCustomReport({ ...report, name }), name };
  };

  const replaceCards = async (cards: readonly ImportedWidget[]) => {
    // The reports come first, as one that is refused leaves the cards alone.
    const takenNames: string[] = [];
    const added: NewDashboardWidget[] = [];
    for (const card of cards) {
      if (card.kind === 'card') {
        added.push(card.widget);
        continue;
      }
      const { id, name } = await saveReport(card, takenNames);
      takenNames.push(name);
      added.push({
        ...card.place,
        type: 'custom-report',
        dashboard_page_id: page.id,
        meta: { id },
      } as NewDashboardWidget);
    }
    for (const { id } of widgets) await removeDashboardWidget(id);
    for (const widget of added) await addDashboardWidget(widget);
  };

  return {
    exportFile: () => {
      saveTextFile(
        `${page.name}.json`,
        writeDashboard(widgets, reports, today),
        'application/json',
      );
      toast({ text: t('{{name}} is exported', { name: page.name }) });
    },
    importFile: async (file: File) => {
      const imported = await readFile(file, page.id);
      if (!imported) {
        toast({ kind: 'problem', text: t('This file is not a dashboard.') });
        return;
      }
      try {
        await batchBudgetUpdates(() => replaceCards(imported.widgets));
        tell(
          imported.skipped > 0
            ? t('Cards are imported, {{count}} of a kind that is not here', {
                count: imported.skipped,
              })
            : t('Cards are imported'),
        );
      } catch {
        toast({
          kind: 'problem',
          text: t('The cards could not be imported. Try again.'),
        });
      }
    },
  };
}
