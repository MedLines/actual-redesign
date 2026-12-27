import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { LinkFlow } from './useLinkFlow';

import {
  type Account,
  type ExternalAccount,
  type NewLinkedAccount,
  useAccounts,
  useBankActions,
  usePending,
} from '@/data';
import { toast } from '@/design-system';

/** An account of the budget, a new one, or none. */
type LinkTarget = string;
type NewAccountStart = Omit<NewLinkedAccount, 'offbudget'>;
export const NOT_LINKED = 'none';
export const NEW_ON_BUDGET = 'new';
export const NEW_OFF_BUDGET = 'new-off-budget';

/** Which account of the budget gets which account at the bank. */
export function useLinkChoices(
  flow: LinkFlow,
  account: Account | undefined,
  onClose: () => void,
) {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const { linkAccount, unlinkAccount } = useBankActions();
  const [chosen, setChosen] = useState<Record<string, LinkTarget>>({});
  const [starts, setStarts] = useState<Record<string, NewAccountStart>>({});
  const provider = flow.guide?.id;
  const externals = flow.accounts.data ?? [];

  const linkedTo = ({ id }: ExternalAccount) =>
    accounts.find(({ account_id }) => account_id === id)?.id ?? NOT_LINKED;
  // The account that asked gets the first one at the bank that is free.
  const isLinked = externals.some(
    external => linkedTo(external) === account?.id,
  );
  const firstFree = isLinked
    ? undefined
    : externals.find(external => linkedTo(external) === NOT_LINKED);
  const targetOf = (external: ExternalAccount): LinkTarget =>
    chosen[external.id] ??
    (account && external === firstFree ? account.id : linkedTo(external));

  /** A broken link is made again although it stays the same. */
  const needsLink = (external: ExternalAccount) => {
    const target = targetOf(external);
    if (target === NOT_LINKED) return false;
    const isBroken =
      account?.id === target &&
      account.bank_sync_status !== null &&
      account.bank_sync_status !== 'ok';
    return target !== linkedTo(external) || isBroken;
  };
  const toLink = externals.filter(needsLink);
  const toUnlink = externals.filter(external => {
    const old = linkedTo(external);
    return old !== NOT_LINKED && targetOf(external) !== old;
  });

  const save = usePending(async () => {
    if (!provider) return;
    for (const external of toUnlink) await unlinkAccount(linkedTo(external));
    for (const external of toLink) {
      const target = targetOf(external);
      const isNew = target === NEW_ON_BUDGET || target === NEW_OFF_BUDGET;
      await linkAccount(
        provider,
        external,
        isNew
          ? {
              newAccount: {
                offbudget: target === NEW_OFF_BUDGET,
                ...starts[external.id],
              },
            }
          : { accountId: target },
      );
    }
    toast({
      text:
        toLink.length > 0
          ? t('{{count}} accounts linked', {
              count: toLink.length,
              defaultValue_one: '{{count}} account linked',
            })
          : t('{{count}} accounts unlinked', {
              count: toUnlink.length,
              defaultValue_one: '{{count}} account unlinked',
            }),
    });
    onClose();
  });
  const saveLabel = () => {
    if (save.isPending) return t('Linking…');
    if (toLink.length === 0 && toUnlink.length > 0) {
      return t('Unlink {{count}} accounts', {
        count: toUnlink.length,
        defaultValue_one: 'Unlink {{count}} account',
      });
    }
    return t('Link {{count}} accounts', {
      count: toLink.length,
      defaultValue_zero: 'Link accounts',
      defaultValue_one: 'Link {{count}} account',
    });
  };
  return {
    targetOf,
    choose: (external: ExternalAccount, target: LinkTarget) => {
      save.reset();
      setChosen({ ...chosen, [external.id]: target });
    },
    startOf: ({ id }: ExternalAccount) => starts[id] ?? {},
    setStart: ({ id }: ExternalAccount, start: NewAccountStart) =>
      setStarts({ ...starts, [id]: start }),
    changed: toLink.length + toUnlink.length,
    saveLabel: saveLabel(),
    save: () => {
      // What went wrong stands in the dialog.
      save.run().catch(() => undefined);
    },
    isPending: save.isPending,
    hasError: save.error !== null,
  };
}

export type LinkChoices = ReturnType<typeof useLinkChoices>;
