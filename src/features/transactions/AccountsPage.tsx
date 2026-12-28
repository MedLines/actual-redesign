import { useTranslation } from 'react-i18next';

import { AccountsHeader } from './accounts/AccountsHeader';
import { AccountSideCard } from './accounts/AccountSideCard';
import { AccountsTotal } from './accounts/AccountsTotal';
import { ClosedAccountsCard } from './accounts/ClosedAccountsCard';

import {
  useAccountBalances,
  useAccounts,
  useHasBanks,
  useIsReadOnly,
  useUncategorizedCount,
} from '@/data';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ItemList,
  ListItem,
  PageLayout,
  PullToRefresh,
  SkeletonRows,
} from '@/design-system';
import { useSyncBanks } from '@/features/sync';
import { sum } from '@/lib/money';
import { paths, useDialog } from '@/navigation';

/** Every account with its balance. A wide window has them in the sidebar. */
export function AccountsPage() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const hasBanks = useHasBanks();
  const { data: accounts } = useAccounts();
  const { data: balances } = useAccountBalances();
  const { data: uncategorized = 0 } = useUncategorizedCount();
  const { open: addAccount } = useDialog('add-account');
  const { open: categorize } = useDialog('categorize');
  const { syncBanks } = useSyncBanks();
  const header = <AccountsHeader />;
  if (!accounts || !balances) {
    return (
      <PageLayout header={header}>
        <SkeletonRows label={t('Loading the accounts')} />
      </PageLayout>
    );
  }
  if (accounts.length === 0) {
    return (
      <PageLayout header={header}>
        <Card>
          {isReadOnly ? (
            <EmptyState icon="bank-columns">
              {t('No accounts in this budget')}
            </EmptyState>
          ) : (
            <EmptyState
              icon="bank-columns"
              title={t('No accounts yet')}
              action={
                <Button variant="main" onPress={() => addAccount()}>
                  {t('Add account')}
                </Button>
              }
            >
              {t(
                'Add the accounts you spend from. Their transactions show here.',
              )}
            </EmptyState>
          )}
        </Card>
      </PageLayout>
    );
  }
  const balanceOf = (id: string) => balances.get(id)?.balance ?? 0;
  const open = accounts.filter(({ closed }) => !closed);
  const page = (
    <PageLayout header={header}>
      <AccountsTotal balance={sum(accounts.map(({ id }) => balanceOf(id)))} />
      {uncategorized > 0 && (
        <ItemList isCard label={t('Uncategorized')}>
          <ListItem
            name={t('Uncategorized')}
            end={<Badge look="count">{uncategorized}</Badge>}
            href={isReadOnly ? paths.account('uncategorized') : undefined}
            onPress={isReadOnly ? undefined : () => categorize()}
          />
        </ItemList>
      )}
      <AccountSideCard
        side="onbudget"
        accounts={open.filter(({ offbudget }) => !offbudget)}
        balanceOf={balanceOf}
      />
      <AccountSideCard
        side="offbudget"
        accounts={open.filter(({ offbudget }) => offbudget)}
        balanceOf={balanceOf}
      />
      <ClosedAccountsCard
        accounts={accounts.filter(({ closed }) => closed)}
        balanceOf={balanceOf}
      />
      {/* The page is as high as the window, and the button is not. */}
      {!isReadOnly && (
        <div>
          <Button
            icon="plus"
            size="large"
            isFullWidth
            onPress={() => addAccount()}
          >
            {t('Add account')}
          </Button>
        </div>
      )}
    </PageLayout>
  );
  if (!hasBanks) return page;
  return (
    <PullToRefresh label={t('Syncing')} onRefresh={() => syncBanks()}>
      {page}
    </PullToRefresh>
  );
}
