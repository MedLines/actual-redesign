import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { NewDashboardDialog } from '../dashboard/NewDashboardDialog';
import { SavedReportsDialog } from '../dashboard/SavedReportsDialog';
import { PhoneTools } from '../shared/PhoneTools';
import { ReportContent } from '../shared/ReportContent';
import { ReportTabs } from '../shared/ReportTabs';
import { TimeFrameButton } from '../shared/TimeFrameButton';

import { CalendarCard } from './CalendarCard';
import { KeptCard } from './KeptCard';
import { MonthsCard } from './MonthsCard';
import { NetWorthCard } from './NetWorthCard';
import { OverviewMenu } from './OverviewMenu';
import { SpendingTable } from './SpendingTable';
import { useOverview } from './useOverview';
import { useOverviewCards } from './useOverviewCards';

import { useNetWorth } from '@/data';
import {
  Card,
  PageHeader,
  PageLayout,
  Stack,
  useIsPhone,
} from '@/design-system';
import { AppliedFilters, FilterMenu } from '@/features/transactions';

const periodClass = css({ width: '210px' });

/** The first page of the reports: what was kept, month by month, and where the rest went. */
export function Overview() {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const cards = useOverviewCards();
  const { settings, change, start, end, earliestMonth, query } = useOverview();
  const { timeFrame, conditions, conditionsOp } = settings;
  const filters = { conditions, conditionsOp };
  const isFiltered = conditions.length > 0;

  const emptyText = () => {
    if (isFiltered) return t('Nothing matches the filters.');
    return earliestMonth && end < earliestMonth
      ? t('There are no transactions in this period.')
      : t('Your spending shows up here, group by group.');
  };
  const period = (
    <TimeFrameButton
      value={timeFrame}
      surface="page"
      onChange={next => change({ timeFrame: next })}
    />
  );
  const filterMenu = <FilterMenu value={filters} onChange={change} />;
  const figures = query.data;
  // The two that decide how high the side column is, so it comes in one piece.
  const netWorth = useNetWorth({ timeFrame, ...filters });
  const isReady = [query, netWorth].every(
    ({ data, isError }) => data !== undefined || isError,
  );
  const kept = figures && (
    <KeptCard
      figures={figures}
      start={start}
      end={end}
      isFiltered={isFiltered}
    />
  );
  const rest = (
    <>
      {cards.isShown('net-worth') && (
        <NetWorthCard timeFrame={timeFrame} start={start} filters={filters} />
      )}
      {cards.isShown('calendar') && (
        <CalendarCard filters={filters} earliestMonth={earliestMonth} />
      )}
    </>
  );

  return (
    <PageLayout
      header={
        <PageHeader
          title={t('Reports')}
          beside={<ReportTabs />}
          actions={
            <>
              {!isPhone && <div className={periodClass}>{period}</div>}
              {!isPhone && filterMenu}
              <OverviewMenu cards={cards} />
            </>
          }
        />
      }
      side={
        // All at once, so the first card does not push the others down.
        isPhone || !isReady ? undefined : (
          <>
            {kept}
            {rest}
          </>
        )
      }
    >
      {isPhone && <PhoneTools period={period} filterMenu={filterMenu} />}
      {isFiltered && (
        <AppliedFilters value={filters} onChange={change} surface="page" />
      )}
      {isPhone && kept}
      {figures ? (
        <Stack gap={12}>
          <MonthsCard months={figures.months} filters={filters} />
          {cards.isShown('spending') && (
            <SpendingTable
              figures={figures}
              start={start}
              end={end}
              filters={filters}
              emptyText={emptyText()}
            />
          )}
        </Stack>
      ) : (
        <Card>
          <ReportContent query={query} emptyText={emptyText()}>
            {() => null}
          </ReportContent>
        </Card>
      )}
      {isPhone && rest}
      <SavedReportsDialog />
      <NewDashboardDialog />
    </PageLayout>
  );
}
