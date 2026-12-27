import { useTranslation } from 'react-i18next';

import { ExternalAccountRow } from './ExternalAccountRow';
import {
  type LinkChoices,
  NEW_OFF_BUDGET,
  NEW_ON_BUDGET,
  NOT_LINKED,
} from './useLinkChoices';
import type { LinkFlow } from './useLinkFlow';

import { type ExternalAccount, useAccounts } from '@/data';
import { EmptyState, ItemList, SkeletonRows, Text } from '@/design-system';

type AccountsStepProps = {
  flow: LinkFlow;
  choices: LinkChoices;
};

/** Every account at the bank, with the account here that gets its transactions. */
export function AccountsStep({ flow, choices }: AccountsStepProps) {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const { data: externals, isPending, isError } = flow.accounts;

  const optionsFor = (external: ExternalAccount) => {
    const taken = externals
      ?.filter(other => other !== external)
      .map(choices.targetOf);
    const free = accounts.filter(
      ({ id, closed, account_sync_source }) =>
        !closed &&
        !taken?.includes(id) &&
        (account_sync_source === null || choices.targetOf(external) === id),
    );
    return [
      { id: NOT_LINKED, label: t('Not linked') },
      ...free.map(({ id, name }) => ({ id, label: name })),
      { id: NEW_ON_BUDGET, label: t('New account') },
      { id: NEW_OFF_BUDGET, label: t('New, off budget') },
    ];
  };
  if (isPending) return <SkeletonRows label={t('Loading the accounts')} />;
  if (isError || externals.length === 0) {
    return (
      <EmptyState icon="bank">
        {isError
          ? t('The accounts could not be loaded. Close this and try again.')
          : t('This bank has no account that can be linked.')}
      </EmptyState>
    );
  }
  return (
    <>
      <ItemList label={t('Accounts at the bank')}>
        {externals.map(external => (
          <ExternalAccountRow
            key={external.id}
            external={external}
            options={optionsFor(external)}
            choices={choices}
          />
        ))}
      </ItemList>
      {choices.hasError && (
        <Text as="p" tone="negative">
          {t('The accounts were not linked. Try again.')}
        </Text>
      )}
    </>
  );
}
