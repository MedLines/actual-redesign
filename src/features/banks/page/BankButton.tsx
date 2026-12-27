import { useTranslation } from 'react-i18next';

import { useBankProblem } from '../useBankProblem';
import { useFixBank } from '../useFixBank';

import { type Account, useServerStatus } from '@/data';
import { Button } from '@/design-system';
import { useSyncBanks } from '@/features/sync';
import { useDialog } from '@/navigation';

/** The one thing to do about the bank of an account: link, change or repair. */
export function BankButton({ account }: { account: Account }) {
  const { t } = useTranslation();
  const { data: server } = useServerStatus();
  const problem = useBankProblem()(account);
  const fix = useFixBank();
  const { isSyncingAccount } = useSyncBanks();
  const link = useDialog('link-bank');
  const options = useDialog('bank-account');
  const isOnline = server?.state === 'online';

  if (!account.account_sync_source) {
    return isOnline ? (
      <Button size="small" onPress={() => link.open(account.id)}>
        {t('Link')}
      </Button>
    ) : null;
  }
  if (problem && isOnline) {
    return (
      <Button
        size="small"
        variant="main"
        isDisabled={isSyncingAccount(account.id)}
        onPress={() => fix(account, problem.fix)}
      >
        {problem.fixLabel}
      </Button>
    );
  }
  return (
    <Button size="small" onPress={() => options.open(account.id)}>
      {t('Edit')}
    </Button>
  );
}
