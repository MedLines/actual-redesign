import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AccountActionItems } from '../page/AccountActionItems';
import type { AccountPageProps } from '../page/AccountPageProps';
import { ListSettingItems } from '../page/ListSettingItems';
import { ReconcileBar } from '../reconcile/ReconcileBar';
import { ReconcileCard } from '../reconcile/ReconcileCard';
import { useIsInView } from '../reconcile/useIsInView';
import { RegisterEmpty } from '../register/RegisterEmpty';
import { RegisterFilters } from '../register/RegisterFilters';
import { useRegisterColumns } from '../register/useRegisterColumns';
import { useRowNames } from '../register/useRowNames';
import { useUpcomingRows } from '../register/useUpcomingRows';
import { useSelection } from '../selection/useSelection';

import { PhoneBalance } from './PhoneBalance';
import { PickedBar } from './PickedBar';
import { TransactionDays } from './TransactionDays';
import { UpcomingList } from './UpcomingList';

import { useIsReadOnly, useRunningBalances } from '@/data';
import {
  Card,
  IconButton,
  Menu,
  MenuDivider,
  MenuItem,
  PageHeader,
  PageLayout,
  PullToRefresh,
  SearchField,
} from '@/design-system';
import { NoteButton } from '@/features/notes';
import { useSyncBanks } from '@/features/sync';
import { paths, useDialog } from '@/navigation';

/** The page of one account or of several, on a phone. */
export function PhoneAccount({
  title,
  view,
  account,
  list,
  found,
  reconcile,
  currentId,
}: AccountPageProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const names = useRowNames();
  const upcoming = useUpcomingRows(view);
  const { transactions } = found;
  const selection = useSelection(transactions);
  const { data: balances } = useRunningBalances(view.accountId ?? '');
  const columns = useRegisterColumns({ viewId: view.id });
  const showsBalance =
    account !== undefined && columns.columns.some(({ id }) => id === 'balance');
  const { syncBanks } = useSyncBanks();
  const { open: openReconcile } = useDialog('reconcile');
  const { ref: cardRef, isInView } = useIsInView();
  const [hasPickingStarted, setHasPickingStarted] = useState(false);
  const isPicking = hasPickingStarted || selection.ids.size > 0;

  const page = (
    <PageLayout
      header={
        <PageHeader
          title={title}
          backHref={paths.accounts()}
          titleAction={
            account && (
              <NoteButton
                noteId={`account-${account.id}`}
                name={account.name}
                canAdd
              />
            )
          }
          actions={
            <Menu
              label={t('Options for {{name}}', { name: title })}
              align="end"
              trigger={
                <IconButton icon="more" label={t('Options')} look="raised" />
              }
            >
              {!isReadOnly && (
                <>
                  {account && !account.closed && (
                    <MenuItem onPress={() => openReconcile()}>
                      {t('Reconcile')}
                    </MenuItem>
                  )}
                  {account ? (
                    <AccountActionItems account={account} />
                  ) : (
                    <MenuItem href={paths.importTransactions()}>
                      {t('Import a file')}
                    </MenuItem>
                  )}
                  <MenuItem onPress={() => setHasPickingStarted(true)}>
                    {t('Pick transactions')}
                  </MenuItem>
                  <MenuDivider />
                </>
              )}
              <ListSettingItems
                title={title}
                view={view}
                list={list}
                found={found}
                columns={columns}
              />
            </Menu>
          }
        />
      }
    >
      {reconcile.isOn ? (
        <ReconcileCard ref={cardRef} reconcile={reconcile} />
      ) : (
        view.scope !== 'uncategorized' && <PhoneBalance view={view} />
      )}
      <SearchField
        label={t('Search {{name}}', { name: title })}
        look="page"
        value={list.search}
        onChange={list.setSearch}
      />
      <RegisterFilters
        surface="page"
        list={list}
        count={transactions.length}
        total={found.total}
      />
      {!list.isNarrowed && <UpcomingList rows={upcoming} names={names} />}
      <TransactionDays
        transactions={transactions}
        names={names}
        balances={showsBalance ? balances : undefined}
        isAccountShown={account === undefined}
        selection={selection}
        isPicking={isPicking}
        asksCategory={view.scope === 'uncategorized'}
        currentId={currentId}
      />
      {transactions.length === 0 && (
        <Card>
          <RegisterEmpty
            found={found}
            isNarrowed={list.isNarrowed}
            onClear={list.clear}
          />
        </Card>
      )}
      {isPicking && (
        <PickedBar
          selection={selection}
          onShowOnly={list.showOnly}
          onDone={() => {
            selection.clear();
            setHasPickingStarted(false);
          }}
        />
      )}
      {reconcile.isOn && !isInView && !isPicking && (
        <ReconcileBar reconcile={reconcile} />
      )}
    </PageLayout>
  );
  // A budget to look at has nothing to sync.
  if (isReadOnly) return page;
  return (
    <PullToRefresh
      label={t('Syncing')}
      onRefresh={() => syncBanks(account?.id)}
    >
      {page}
    </PullToRefresh>
  );
}
