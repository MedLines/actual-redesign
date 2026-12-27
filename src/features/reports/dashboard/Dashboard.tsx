import { useTranslation } from 'react-i18next';

import { ReportTabs } from '../shared/ReportTabs';

import { AddCardMenu } from './AddCardMenu';
import { customReportPath } from './customReportPath';
import { DashboardGrid } from './DashboardGrid';
import { DashboardMenu } from './DashboardMenu';
import { ImportCardsDialog } from './ImportCardsDialog';
import { NewDashboardDialog } from './NewDashboardDialog';
import { RenameCardDialog } from './RenameCardDialog';
import { RenameDashboardDialog } from './RenameDashboardDialog';
import { SavedReportsDialog } from './SavedReportsDialog';
import { useDashboardCards } from './useDashboardCards';
import { useDashboardFile } from './useDashboardFile';

import {
  type DashboardPage,
  useCustomReports,
  useDashboardWidgets,
  useIsReadOnly,
} from '@/data';
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
  PageLayout,
  SkeletonRows,
} from '@/design-system';

/** A page of cards that someone puts together and arranges. */
export function Dashboard({ page }: { page: DashboardPage }) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { data: widgets, isError, refetch } = useDashboardWidgets(page.id);
  const { data: reports = [] } = useCustomReports();
  const cards = useDashboardCards(page.id, widgets ?? []);
  const file = useDashboardFile(page, widgets ?? [], reports);
  return (
    <PageLayout
      header={
        <PageHeader
          title={t('Reports')}
          beside={<ReportTabs dashboardId={page.id} />}
          actions={
            <>
              {!isReadOnly && (
                <AddCardMenu cards={cards} dashboardId={page.id} />
              )}
              <DashboardMenu page={page} onExport={file.exportFile} />
            </>
          }
        />
      }
    >
      {isError && (
        <EmptyState
          action={
            <Button size="small" onPress={() => void refetch()}>
              {t('Try again')}
            </Button>
          }
        >
          {t('The cards could not be read.')}
        </EmptyState>
      )}
      {!widgets && !isError && (
        <Card>
          <SkeletonRows label={t('Loading the cards')} />
        </Card>
      )}
      {widgets?.length === 0 && (
        <Card>
          <EmptyState
            action={
              !isReadOnly && (
                <Button href={customReportPath(undefined, page.id)}>
                  {t('Build a report')}
                </Button>
              )
            }
          >
            {t('This dashboard is empty.')}
          </EmptyState>
        </Card>
      )}
      {widgets && widgets.length > 0 && (
        <DashboardGrid widgets={widgets} reports={reports} cards={cards} />
      )}
      <NewDashboardDialog />
      <RenameDashboardDialog page={page} />
      <RenameCardDialog widgets={widgets ?? []} reports={reports} />
      <ImportCardsDialog onImport={file.importFile} />
      <SavedReportsDialog dashboardId={page.id} />
    </PageLayout>
  );
}
