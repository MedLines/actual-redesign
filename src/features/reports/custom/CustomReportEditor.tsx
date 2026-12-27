import { useTranslation } from 'react-i18next';

import { SavedReportsDialog } from '../dashboard/SavedReportsDialog';
import { ExportButton } from '../shared/ExportButton';
import { NameDialog } from '../shared/NameDialog';
import { PhoneTools } from '../shared/PhoneTools';
import { ReportMain } from '../shared/ReportMain';
import { ReportTable } from '../shared/ReportTable';

import { CustomReportMenu } from './CustomReportMenu';
import { CustomReportSide } from './CustomReportSide';
import { CustomReportView } from './CustomReportView';
import { readLeftOut, withLeftOut } from './pickedCategories';
import { ReportPeriodButton } from './ReportPeriodButton';
import { useCustomReportTable } from './useCustomReportTable';
import { useReportSaving } from './useReportSaving';

import type { CustomReport, FilterConditions } from '@/data';
import { PageHeader, PageLayout, useIsPhone } from '@/design-system';
import { AppliedFilters, FilterMenu } from '@/features/transactions';
import { paths, useAddressState, useFormDialog } from '@/navigation';

type CustomReportEditorProps = {
  /** Left out for a new report. */
  saved?: CustomReport;
  reports: readonly CustomReport[];
};

/** Builds a report of your own: what it shows, its figures and its settings. */
export function CustomReportEditor({
  saved,
  reports,
}: CustomReportEditorProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const [dashboardId] = useAddressState('dashboard');
  const saveAsNew = useFormDialog('save-as-new');
  const saving = useReportSaving(saved, reports, dashboardId);
  const { report, change } = saving;
  const table = useCustomReportTable(report);
  const hasFigures = table !== undefined && table.rows.length > 0;
  const isSaved = saved !== undefined;
  const title = report.name.trim() || t('New report');

  const { own, ...leftOut } = readLeftOut(report);
  const filters = { conditions: own, conditionsOp: report.conditionsOp };
  const changeFilters = (next: FilterConditions) =>
    change(withLeftOut(leftOut, next));
  const filterMenu = <FilterMenu value={filters} onChange={changeFilters} />;

  return (
    <PageLayout
      sidePlace="afterFirst"
      header={
        <PageHeader
          title={title}
          backHref={paths.reports(dashboardId ?? undefined)}
          actions={
            <>
              {!isPhone && filterMenu}
              {!isPhone && table && (
                <ExportButton title={title} table={table} />
              )}
              <CustomReportMenu
                isSaved={isSaved}
                dashboardId={dashboardId ?? undefined}
                saving={saving}
              />
            </>
          }
        />
      }
      side={<CustomReportSide isSaved={isSaved} saving={saving} />}
    >
      <ReportMain
        isStretched={!hasFigures}
        above={
          <>
            {isPhone && (
              <PhoneTools
                period={
                  <ReportPeriodButton
                    report={report}
                    surface="page"
                    onChange={change}
                  />
                }
                filterMenu={filterMenu}
              />
            )}
            {own.length > 0 && (
              <AppliedFilters
                value={filters}
                onChange={changeFilters}
                surface="page"
              />
            )}
          </>
        }
      >
        <CustomReportView report={report} size="page" isNarrow={isPhone} />
      </ReportMain>
      {hasFigures && <ReportTable data={table} />}
      <SavedReportsDialog dashboardId={dashboardId ?? undefined} />
      <NameDialog
        key={saveAsNew.key}
        title={t('Save as a new report')}
        saveLabel={t('Save')}
        name={saving.isChanged ? report.name : ''}
        taken={reports.map(({ name }) => name)}
        takenText={t('There is already a report with that name.')}
        isOpen={saveAsNew.isOpen}
        onClose={saveAsNew.close}
        onSave={name => saving.create({ ...report, name })}
      />
    </PageLayout>
  );
}
