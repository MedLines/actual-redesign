import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import { accountViewOf } from './page/accountView';
import { useAccountTransactions } from './page/useAccountTransactions';
import { useListState } from './page/useListState';
import { usePageTitle } from './page/usePageTitle';
import { WideAccount } from './page/WideAccount';
import { PhoneAccount } from './phone/PhoneAccount';
import { ReconcileDialog } from './reconcile/ReconcileDialog';
import { useReconcile } from './reconcile/useReconcile';

import { useAccounts } from '@/data';
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
  PageLayout,
  useIsPhone,
} from '@/design-system';
import {
  useAfterClose,
  paths,
  useAddressState,
  useFormDialog,
} from '@/navigation';

/** The transactions of one account, or of several together. */
export function AccountPage() {
  const { t } = useTranslation();
  const { accountId: id = 'all' } = useParams();
  const isPhone = useIsPhone();
  const view = useMemo(() => accountViewOf(id), [id]);
  const { data: accounts } = useAccounts();
  const account = accounts?.find(each => each.id === view.accountId);
  const list = useListState();
  const found = useAccountTransactions(view, list);
  const title = usePageTitle(view, account);
  const reconcile = useReconcile(id);
  const [currentId] = useAddressState('transaction');
  const dialog = useFormDialog('reconcile');
  const afterClose = useAfterClose(dialog.isOpen);

  if (accounts && view.accountId !== undefined && !account) {
    return (
      <PageLayout header={<PageHeader title={t('Transactions')} />}>
        <Card>
          <EmptyState
            icon="bank-columns"
            title={t('This account is not here')}
            action={
              <Button href={paths.allTransactions()}>
                {t('Show all accounts')}
              </Button>
            }
          >
            {t('It may have been deleted.')}
          </EmptyState>
        </Card>
      </PageLayout>
    );
  }
  const Page = isPhone ? PhoneAccount : WideAccount;
  return (
    <>
      <Page
        // Another account starts with nothing picked and nothing open.
        key={id}
        title={title}
        view={view}
        account={account}
        list={list}
        found={found}
        reconcile={reconcile}
        currentId={currentId}
      />
      {account && (
        <ReconcileDialog
          key={dialog.key}
          account={account}
          isOpen={dialog.isOpen}
          onStart={balance => {
            afterClose(() => reconcile.start(balance));
            dialog.close();
          }}
          onClose={dialog.close}
        />
      )}
    </>
  );
}
