import { useTranslation } from 'react-i18next';

import type { OptionGroups } from './pickerTypes';

import { type Payee, useAccounts, useCommonPayees, usePayees } from '@/data';

type PayeeOptionsSettings = {
  /** Offers accounts, to move money between them. */
  includesTransfers?: boolean;
};

const toOption = ({ id, name }: Payee) => ({ id, label: name });
const byName = (a: Payee, b: Payee) => a.name.localeCompare(b.name);

/** Favourites first, then the ones used lately, as in Actual. */
export function usePayeeOptions({
  includesTransfers = true,
}: PayeeOptionsSettings = {}): OptionGroups {
  const { t } = useTranslation();
  const { data: payees = [] } = usePayees();
  const { data: common = [] } = useCommonPayees();
  const { data: accounts = [] } = useAccounts();

  const closedIds = new Set(
    accounts.filter(({ closed }) => closed).map(({ id }) => id),
  );
  const ordinary = payees.filter(payee => payee.transfer_acct === null);
  const suggested = [
    ...ordinary.filter(payee => payee.favorite).sort(byName),
    ...common.filter(payee => !payee.favorite && payee.transfer_acct === null),
  ];
  const suggestedIds = new Set(suggested.map(({ id }) => id));
  const others = ordinary
    .filter(({ id }) => !suggestedIds.has(id))
    .sort(byName);
  const transfers = payees.filter(
    ({ transfer_acct: accountId }) =>
      accountId !== null && !closedIds.has(accountId),
  );

  return [
    { label: t('Suggested payees'), options: suggested.map(toOption) },
    { label: t('Payees'), options: others.map(toOption) },
    {
      label: t('Transfer to or from'),
      options: includesTransfers ? transfers.map(toOption) : [],
    },
  ].filter(group => group.options.length > 0);
}
