import { useTranslation } from 'react-i18next';

import { FindSchedulesDialog } from './find/FindSchedulesDialog';
import { ScheduleList } from './list/ScheduleList';
import { ScheduleSheet } from './list/ScheduleSheet';
import { SchedulesMenu } from './list/SchedulesMenu';
import { ScheduleTable } from './list/ScheduleTable';
import { usePaidPayments } from './list/usePaidPayments';
import { useScheduleList } from './list/useScheduleList';
import { GoingOutCard } from './side/GoingOutCard';
import { PaymentCalendar } from './side/PaymentCalendar';
import { UpcomingLengthDialog } from './upcoming/UpcomingLengthDialog';

import { useDates, useIsReadOnly } from '@/data';
import {
  Button,
  Card,
  EmptyState,
  IconButton,
  PageHeader,
  PageLayout,
  SearchField,
  SkeletonRows,
  useIsPhone,
} from '@/design-system';
import { LoadProblem, useLastItem } from '@/features/shared';
import { monthOf } from '@/lib/months';
import { paths, useAddressState, useDialog } from '@/navigation';

export function SchedulesPage() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { today } = useDates();
  const isPhone = useIsPhone();
  const list = useScheduleList();
  const { rows, groups, completed = [], search } = list;
  const wanted = new Set(groups?.flatMap(group => group.rows));
  const paid = usePaidPayments(monthOf(today), rows).filter(
    ({ row }) => search === '' || wanted.has(row),
  );
  const [openedId, setOpenedId] = useAddressState('schedule');
  const lastOpenedId = useLastItem(openedId);
  const scheduleDialog = useDialog('schedule');
  const findDialog = useDialog('find-schedules');

  const inSheet = rows?.find(({ id }) => id === lastOpenedId);
  const hasMatches =
    groups !== undefined &&
    groups.length + completed.length + (isPhone ? 0 : paid.length) > 0;
  const add = () => scheduleDialog.open();

  const searchField = (
    <SearchField
      label={isPhone ? t('Search schedules') : t('Search')}
      value={search}
      onChange={list.setSearch}
    />
  );
  const goingOut = list.expectedSoon && (
    <GoingOutCard
      payments={list.expectedSoon}
      until={list.soon}
      isShort={isPhone}
    />
  );
  const calendar = rows && <PaymentCalendar rows={rows} />;

  return (
    <PageLayout
      header={
        <PageHeader
          title={t('Schedules')}
          backHref={isPhone ? paths.more() : undefined}
          actions={
            <>
              {!isPhone && searchField}
              {!isReadOnly &&
                (isPhone ? (
                  <IconButton
                    icon="plus"
                    label={t('Add schedule')}
                    onPress={add}
                  />
                ) : (
                  <Button icon="plus" onPress={add}>
                    {t('Add schedule')}
                  </Button>
                ))}
              <SchedulesMenu />
            </>
          }
        />
      }
      side={
        !isPhone && (
          <>
            {goingOut}
            {calendar}
          </>
        )
      }
    >
      {isPhone && searchField}
      {isPhone && goingOut}
      {list.isError && <LoadProblem onRetry={list.retry} />}
      {!groups && !list.isError && (
        <Card inset="list">
          <SkeletonRows
            label={t('Loading the schedules')}
            hasHeader
            count={8}
          />
        </Card>
      )}
      {groups && !hasMatches && (
        <Card isStretched>
          {search === '' ? (
            <EmptyState
              action={
                !isReadOnly && (
                  <Button icon="search" onPress={() => findDialog.open()}>
                    {t('Find schedules')}
                  </Button>
                )
              }
            >
              {t('Bills, pay and savings that repeat show up here.')}
            </EmptyState>
          ) : (
            <EmptyState>{t('No schedules match.')}</EmptyState>
          )}
        </Card>
      )}
      {groups && hasMatches && !isPhone && (
        <ScheduleTable groups={groups} paid={paid} completed={completed} />
      )}
      {groups && hasMatches && isPhone && (
        <ScheduleList
          groups={groups}
          completed={completed}
          onOpen={id => setOpenedId(id, { isStep: true })}
        />
      )}
      {isPhone && list.hasSchedules && calendar}
      {inSheet && (
        <ScheduleSheet
          row={inSheet}
          isOpen={isPhone && openedId !== null}
          onClose={() => setOpenedId(null)}
        />
      )}
      <FindSchedulesDialog />
      <UpcomingLengthDialog />
    </PageLayout>
  );
}
