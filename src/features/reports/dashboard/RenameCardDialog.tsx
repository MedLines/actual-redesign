import { useTranslation } from 'react-i18next';

import { useReportTitles } from '../kinds/useReportTitles';
import { NameDialog } from '../shared/NameDialog';

import {
  type CustomReport,
  type DashboardWidget,
  type DashboardWidgetUpdate,
  useCustomReportActions,
  useDashboardActions,
} from '@/data';
import { useUndoToast } from '@/features/shared';
import { useFormDialog } from '@/navigation';

type RenameCardDialogProps = {
  widgets: readonly DashboardWidget[];
  reports: readonly CustomReport[];
};

/** Gives a card a name of its own. Without one it says what it shows. */
export function RenameCardDialog({ widgets, reports }: RenameCardDialogProps) {
  const { t } = useTranslation();
  const tell = useUndoToast();
  const dialog = useFormDialog('rename-card');
  const { titleOf, plainTitleOf } = useReportTitles();
  const { updateDashboardWidget } = useDashboardActions();
  const { updateCustomReport } = useCustomReportActions();

  const widget = widgets.find(({ id }) => id === dialog.itemId);
  if (!widget) return null;
  const shared = {
    title: t('Rename card'),
    saveLabel: t('Rename'),
    isOpen: dialog.isOpen,
    onClose: dialog.close,
  };

  if (widget.type === 'custom-report') {
    const report = reports.find(({ id }) => id === widget.meta.id);
    if (!report) return null;
    return (
      <NameDialog
        key={dialog.key}
        {...shared}
        name={report.name}
        taken={reports
          .filter(({ id }) => id !== report.id)
          .map(({ name }) => name)}
        takenText={t('There is already a report with that name.')}
        onSave={async name => {
          dialog.close();
          await updateCustomReport(report.id, { name });
          tell(t('Renamed to {{name}}', { name }));
        }}
      />
    );
  }
  return (
    <NameDialog
      key={dialog.key}
      {...shared}
      name={titleOf(widget)}
      onSave={async typed => {
        dialog.close();
        const plain = plainTitleOf(widget);
        const name = typed === plain ? undefined : typed;
        await updateDashboardWidget({
          id: widget.id,
          meta: { ...widget.meta, name },
        } as DashboardWidgetUpdate);
        tell(t('Renamed to {{name}}', { name: name ?? plain }));
      }}
    />
  );
}
