import { useTranslation } from 'react-i18next';

import type { OptionGroups } from './pickerTypes';

import { type Account, useAccounts } from '@/data';

type AccountOptionsSettings = {
  includesClosed?: boolean;
  /** Offered even when it is closed, because it is the current choice. */
  chosenId?: string | null;
};

const toOption = ({ id, name }: Account) => ({ id, label: name });

export function useAccountOptions({
  includesClosed = false,
  chosenId = null,
}: AccountOptionsSettings = {}): OptionGroups {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const open = accounts.filter(({ closed }) => !closed);
  const closed = accounts.filter(
    account => account.closed && (includesClosed || account.id === chosenId),
  );
  return [
    {
      label: t('On budget'),
      options: open.filter(({ offbudget }) => !offbudget).map(toOption),
    },
    {
      label: t('Off budget'),
      options: open.filter(({ offbudget }) => offbudget).map(toOption),
    },
    { label: t('Closed'), options: closed.map(toOption) },
  ].filter(group => group.options.length > 0);
}
