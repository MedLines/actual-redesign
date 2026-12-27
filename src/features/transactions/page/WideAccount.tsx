import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { ReconcileBar } from '../reconcile/ReconcileBar';
import { ReconcileCard } from '../reconcile/ReconcileCard';
import { useIsInView } from '../reconcile/useIsInView';
import { Register } from '../register/Register';
import { useRegisterColumns } from '../register/useRegisterColumns';
import { useSplits } from '../register/useSplits';
import { useUpcomingRows } from '../register/useUpcomingRows';

import { AccountActionItems } from './AccountActionItems';
import type { AccountPageProps } from './AccountPageProps';
import { BalanceCard } from './BalanceCard';
import { ColumnsDialog } from './ColumnsDialog';
import { ListSettingItems } from './ListSettingItems';
import { OutlookCard } from './OutlookCard';
import { useChartShown } from './useChartShown';

import { useIsReadOnly } from '@/data';
import {
  Button,
  IconButton,
  Menu,
  MenuDivider,
  MenuItem,
  PageHeader,
  PageLayout,
  media,
  theme,
} from '@/design-system';
import { NoteButton } from '@/features/notes';
import { useShortcuts } from '@/features/shortcuts';
import { paths, useDialog } from '@/navigation';

const topClass = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.82fr) minmax(0, 1fr)',
  gap: theme.space[12],
  // On a small laptop the balance comes first and the chart takes the rest.
  [media.compact]: {
    gridTemplateColumns: '300px minmax(0, 1fr)',
    '& > :last-child': { order: -1 },
  },
});
const alone = css({ display: 'grid' });

const inOneAccount = ['account'] as const;
const inSeveralAccounts = ['balance'] as const;

/** The page of one account or of several, on a wide window. */
export function WideAccount({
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
  const [isAdding, setIsAdding] = useState(false);
  const splits = useSplits();
  const upcoming = useUpcomingRows(view);
  const chart = useChartShown(view);
  const columns = useRegisterColumns({
    viewId: view.id,
    without: account ? inOneAccount : inSeveralAccounts,
    hasSelection: !isReadOnly,
  });
  const { open: openReconcile } = useDialog('reconcile');
  const { ref: cardRef, isInView } = useIsInView();
  const canReconcile = !isReadOnly && account?.closed === false;
  const canAdd = !isReadOnly && !account?.closed;
  useShortcuts({ t: canAdd ? () => setIsAdding(true) : undefined });

  return (
    <PageLayout
      header={
        <PageHeader
          title={title}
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
            <>
              {canAdd && (
                <Button icon="plus" onPress={() => setIsAdding(true)}>
                  {t('Add transaction')}
                </Button>
              )}
              <Menu
                label={t('Options for {{name}}', { name: title })}
                align="end"
                trigger={
                  <IconButton icon="more" label={t('Options')} look="quiet" />
                }
              >
                {!isReadOnly && (
                  <>
                    {account ? (
                      <AccountActionItems account={account} />
                    ) : (
                      <MenuItem href={paths.importTransactions()}>
                        {t('Import a file')}
                      </MenuItem>
                    )}
                    <MenuDivider />
                  </>
                )}
                <ListSettingItems
                  title={title}
                  view={view}
                  list={list}
                  found={found}
                  splits={splits}
                  columns={columns}
                />
              </Menu>
            </>
          }
        />
      }
    >
      {view.scope !== 'uncategorized' && (
        <div className={chart.isShown ? topClass : alone}>
          {chart.isShown && <OutlookCard view={view} />}
          {reconcile.isOn ? (
            <ReconcileCard ref={cardRef} reconcile={reconcile} />
          ) : (
            <BalanceCard
              view={view}
              onReconcile={canReconcile ? () => openReconcile() : undefined}
            />
          )}
        </div>
      )}
      <Register
        title={title}
        view={view}
        list={list}
        found={found}
        columns={columns.columns}
        splits={splits}
        upcoming={upcoming}
        currentId={currentId}
        isAdding={isAdding}
        onAddingEnd={() => setIsAdding(false)}
      />
      {reconcile.isOn && !isInView && <ReconcileBar reconcile={reconcile} />}
      <ColumnsDialog columns={columns} />
    </PageLayout>
  );
}
