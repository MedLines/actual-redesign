import { useTranslation } from 'react-i18next';

import { useReportWords } from '../custom/useReportWords';

import { customReportPath } from './customReportPath';
import { useTargetDashboard } from './useTargetDashboard';

import { useCustomReports, useIsReadOnly } from '@/data';
import { Button, Dialog, ItemList, ListItem, Text } from '@/design-system';
import { useDialog } from '@/navigation';

/** The reports someone saved, to open or to put on a dashboard. */
export function SavedReportsDialog({ dashboardId }: { dashboardId?: string }) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const dialog = useDialog('saved-reports');
  const { summaryOf } = useReportWords();
  const { data: reports = [] } = useCustomReports();
  const { cards, hasReport } = useTargetDashboard(dashboardId);
  return (
    <Dialog
      title={t('Saved reports')}
      isOpen={dialog.isOpen}
      onOpenChange={dialog.close}
      actions={
        <>
          <Button size="large" onPress={dialog.close}>
            {t('Close')}
          </Button>
          {!isReadOnly && (
            <Button
              variant="main"
              size="large"
              href={customReportPath(undefined, dashboardId)}
            >
              {t('New report')}
            </Button>
          )}
        </>
      }
    >
      {reports.length === 0 ? (
        <Text as="p" tone="mid">
          {isReadOnly
            ? t('No saved reports in this budget')
            : t('Reports you save show up here.')}
        </Text>
      ) : (
        <ItemList label={t('Saved reports')}>
          {reports.map(report => (
            <ListItem
              key={report.id}
              name={report.name}
              detail={summaryOf(report)}
              href={customReportPath(report.id, dashboardId)}
              end={
                hasReport(report.id) ? (
                  <Text size="small" tone="dim">
                    {t('On a card')}
                  </Text>
                ) : (
                  !isReadOnly && (
                    <Button
                      size="small"
                      onPress={() => void cards.addCustomReport(report)}
                    >
                      {t('Add card')}
                    </Button>
                  )
                )
              }
            />
          ))}
        </ItemList>
      )}
    </Dialog>
  );
}
