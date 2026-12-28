import { useTranslation } from 'react-i18next';

import { BankDialogs } from './BankDialogs';
import { BankLists } from './page/BankLists';
import { BankTable } from './page/BankTable';
import { IntervalCard } from './page/IntervalCard';
import { NoServerCard } from './page/NoServerCard';
import { ProvidersCard } from './page/ProvidersCard';
import { useBankGroups } from './page/useBankGroups';

import { useHasBanks, useServerStatus } from '@/data';
import {
  Button,
  Card,
  EmptyState,
  IconButton,
  Inline,
  PageHeader,
  PageLayout,
  SkeletonRows,
  useIsPhone,
} from '@/design-system';
import { useSyncBanks } from '@/features/sync';
import { paths, useDialog } from '@/navigation';

/** Which accounts get their transactions from a bank, and through whom. */
export function BanksPage() {
  const { t } = useTranslation();
  const hasBanks = useHasBanks();
  const isPhone = useIsPhone();
  const groups = useBankGroups();
  const { data: server } = useServerStatus();
  const { syncBanks, isSyncing } = useSyncBanks();
  const link = useDialog('link-bank');
  const addAccount = useDialog('add-account');
  const isOnline = server?.state === 'online';
  const hasLinked = groups?.some(({ id }) => id === 'linked') ?? false;

  if (!hasBanks) {
    return (
      <PageLayout
        header={
          <PageHeader
            title={t('Bank sync')}
            backHref={isPhone ? paths.more() : undefined}
          />
        }
      >
        <Card isStretched>
          <EmptyState icon="bank">
            {t(
              'Bank sync needs a server. This budget is only in this browser.',
            )}
          </EmptyState>
        </Card>
      </PageLayout>
    );
  }

  const syncAll = isOnline && hasLinked && (
    <Button icon="sync" isDisabled={isSyncing} onPress={() => void syncBanks()}>
      {isSyncing ? t('Syncing…') : t('Sync all')}
    </Button>
  );
  const actions = isPhone ? (
    isOnline && (
      <IconButton
        icon="plus"
        label={t('Link bank account')}
        onPress={() => link.open()}
      />
    )
  ) : (
    <>
      {syncAll}
      {isOnline && (
        <Button icon="plus" variant="main" onPress={() => link.open()}>
          {t('Link bank account')}
        </Button>
      )}
    </>
  );

  return (
    <PageLayout
      header={
        <PageHeader
          title={t('Bank sync')}
          backHref={isPhone ? paths.more() : undefined}
          actions={actions}
        />
      }
      side={
        !isPhone &&
        server &&
        (isOnline ? (
          <>
            <IntervalCard />
            <ProvidersCard />
          </>
        ) : (
          <NoServerCard state={server.state} />
        ))
      }
    >
      {isPhone && server && !isOnline && <NoServerCard state={server.state} />}
      {!groups && (
        <Card inset="list">
          <SkeletonRows label={t('Loading the accounts')} hasHeader />
        </Card>
      )}
      {groups?.length === 0 && (
        <Card>
          <EmptyState
            icon="bank"
            action={
              <Button icon="plus" onPress={() => addAccount.open()}>
                {t('Add account')}
              </Button>
            }
          >
            {t('Add an account first, or link a bank and get its accounts.')}
          </EmptyState>
        </Card>
      )}
      {groups &&
        groups.length > 0 &&
        (isPhone ? (
          <BankLists groups={groups} />
        ) : (
          <BankTable groups={groups} />
        ))}
      {isPhone && syncAll && <Inline justify="center">{syncAll}</Inline>}
      {isPhone && isOnline && (
        <>
          <IntervalCard />
          <ProvidersCard />
        </>
      )}
      <BankDialogs />
    </PageLayout>
  );
}
