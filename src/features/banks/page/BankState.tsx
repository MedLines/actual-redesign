import { useTranslation } from 'react-i18next';

import { useBankProblem } from '../useBankProblem';

import { type Account, useServerStatus } from '@/data';
import { Text, TextLink } from '@/design-system';
import { useSyncBanks } from '@/features/sync';
import { useDialog } from '@/navigation';

/** Whether an account has what its bank has. A problem opens its explanation. */
export function BankState({ account }: { account: Account }) {
  const { t } = useTranslation();
  const { data: server } = useServerStatus();
  const problem = useBankProblem()(account);
  const { isSyncingAccount } = useSyncBanks();
  const explain = useDialog('bank-problem');

  if (isSyncingAccount(account.id)) {
    return (
      <Text size="small" weight="medium">
        {t('Syncing…')}
      </Text>
    );
  }
  if (problem) {
    return (
      <TextLink
        size="small"
        tone="negative"
        onPress={() => explain.open(account.id)}
      >
        {problem.title}
      </TextLink>
    );
  }
  if (server?.state !== 'online') {
    return (
      <Text size="small" tone="soft">
        {t('Not syncing')}
      </Text>
    );
  }
  return (
    <Text size="small" tone="positive">
      {t('Up to date')}
    </Text>
  );
}
