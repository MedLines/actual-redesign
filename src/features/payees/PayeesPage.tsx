import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { MergePayeesDialog } from './MergePayeesDialog';
import { PayeeDetails } from './PayeeDetails';
import { PayeeList } from './PayeeList';
import { PayeesMenu } from './PayeesMenu';
import { PayeeTable } from './PayeeTable';
import { SimilarPayeeNotice } from './SimilarPayeeNotice';
import { usePayeeChanges } from './usePayeeChanges';
import { usePayeeList } from './usePayeeList';

import {
  Card,
  EmptyState,
  PageHeader,
  PageLayout,
  SearchField,
  SidePanel,
  SkeletonRows,
  Switched,
  useHasSideColumn,
  useIsPhone,
} from '@/design-system';
import { LoadProblem, useLastItem } from '@/features/shared';
import { paths, useAddressState, useFormDialog } from '@/navigation';

const nobody: ReadonlySet<string> = new Set();

export function PayeesPage() {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const hasSideColumn = useHasSideColumn();
  const list = usePayeeList();
  const { payees = [], groups } = list;
  const changes = usePayeeChanges(payees);
  const [openedId, setOpenedId] = useAddressState('payee');
  const lastOpenedId = useLastItem(openedId);
  const [selected, setSelected] = useState(nobody);
  const mergeDialog = useFormDialog('merge-payees');

  const payeeWithId = (id: string | null) =>
    payees.find(payee => payee.id === id);
  const beside = payeeWithId(openedId) ?? groups?.[0]?.payees[0];
  const inPanel = payeeWithId(lastOpenedId);
  const placeOf = (id: string) =>
    groups?.flatMap(group => group.payees).findIndex(each => each.id === id) ??
    0;
  /** Back closes the panel. Beside the list there is nothing to close. */
  const open = (id: string) => setOpenedId(id, { isStep: !hasSideColumn });
  const isFiltered = list.search !== '' || list.onlyUnused;

  const searchField = (
    <SearchField
      label={isPhone ? t('Search payees') : t('Search')}
      value={list.search}
      onChange={list.setSearch}
    />
  );
  const unused = payees.filter(({ isUnused }) => isUnused);

  return (
    <PageLayout
      header={
        <PageHeader
          title={t('Payees')}
          backHref={isPhone ? paths.more() : undefined}
          actions={
            <>
              {!isPhone && searchField}
              <PayeesMenu
                hasUnused={unused.length > 0}
                onlyUnused={list.onlyUnused}
                onOnlyUnusedChange={list.setOnlyUnused}
                onDeleteUnused={() => void changes.remove(unused)}
              />
            </>
          }
        />
      }
      side={
        hasSideColumn &&
        beside && (
          <Card isStretched label={beside.name}>
            <Switched id={beside.id} order={placeOf(beside.id)} axis="y">
              <PayeeDetails
                payee={beside}
                changes={changes}
                onReplaced={setOpenedId}
              />
            </Switched>
          </Card>
        )
      }
    >
      {isPhone && searchField}
      <SimilarPayeeNotice
        payees={payees}
        // Beside the list it shows what came of it. A panel over the list would be in the way.
        onMerged={id => hasSideColumn && setOpenedId(id)}
      />
      {list.isError && <LoadProblem onRetry={list.retry} />}
      {!groups && !list.isError && (
        <Card inset="list">
          <SkeletonRows label={t('Loading the payees')} hasHeader count={8} />
        </Card>
      )}
      {groups?.length === 0 && (
        <Card isStretched>
          <EmptyState>
            {isFiltered
              ? t('No payees match.')
              : t('Everyone you pay shows up here.')}
          </EmptyState>
        </Card>
      )}
      {groups && groups.length > 0 && isPhone && (
        <PayeeList groups={groups} onOpen={open} />
      )}
      {groups && groups.length > 0 && !isPhone && (
        <PayeeTable
          groups={groups}
          currentId={hasSideColumn ? beside?.id : undefined}
          onOpen={open}
          sort={list.sort}
          onSortChange={list.setSort}
          selected={selected}
          onSelectedChange={setSelected}
          onMerge={() => mergeDialog.open()}
          changes={changes}
        />
      )}

      <SidePanel
        title={t('Payee')}
        isOpen={!hasSideColumn && openedId !== null && inPanel !== undefined}
        onOpenChange={() => setOpenedId(null)}
      >
        {inPanel && (
          <PayeeDetails
            key={inPanel.id}
            payee={inPanel}
            changes={changes}
            isInPanel
            onReplaced={setOpenedId}
          />
        )}
      </SidePanel>
      <MergePayeesDialog
        key={mergeDialog.key}
        payees={payees.filter(({ id }) => selected.has(id))}
        isOpen={mergeDialog.isOpen}
        onClose={mergeDialog.close}
        onMerged={id => {
          setSelected(nobody);
          setOpenedId(id);
        }}
      />
    </PageLayout>
  );
}
