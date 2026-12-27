import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AccountPicker } from '../pickers/AccountPicker';
import { CategoryPicker } from '../pickers/CategoryPicker';

import type { AccountDialogProps } from './AccountDialogProps';
import { useCloseAccount } from './useCloseAccount';

import {
  useAccountBalances,
  useAccounts,
  useMoney,
  useTransactions,
} from '@/data';
import { Button, Dialog, Stack, Text, TextLink } from '@/design-system';

/** Closes an account. Someone chooses where its money goes, nothing is filled in. */
export function CloseAccountDialog(props: AccountDialogProps) {
  const { account, isOpen, onClose } = props;
  const { t } = useTranslation();
  const { format } = useMoney();
  const { data: accounts } = useAccounts();
  const { data: balances } = useAccountBalances();
  const { data: found } = useTransactions({ accountId: account.id });
  const { close, remove, isPending, error } = useCloseAccount(props);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [showsErrors, setShowsErrors] = useState(false);

  // It opens with everything it has to say, so it does not grow while it comes in.
  if (!found || !balances) return null;

  const { id, name } = account;
  const balance = balances.get(id)?.balance ?? 0;
  const count = found.transactions.length;
  const others = accounts?.filter(each => each.id !== id && !each.closed) ?? [];
  const target = others.find(each => each.id === targetId);
  const isCrossing =
    target !== undefined && target.offbudget !== account.offbudget;

  const submit = () => {
    const isMissing =
      balance !== 0 && (!target || (isCrossing && categoryId === null));
    setShowsErrors(isMissing);
    if (isMissing) return;
    const category = isCrossing ? (categoryId ?? undefined) : undefined;
    const done = count === 0 ? remove() : close(target?.id, category);
    done.catch(() => undefined);
  };
  const targetError =
    others.length > 0
      ? t('Choose an account for the money.')
      : t('Add another account first, to move the money to.');
  return (
    <Dialog
      title={t('Close {{name}}?', { name })}
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={submit}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isFullWidth
          isDisabled={isPending}
        >
          {isPending ? t('Closing…') : t('Close account')}
        </Button>
      }
    >
      <Stack gap={16}>
        {balance === 0 ? (
          <Text as="p" tone="mid">
            {count > 0
              ? t(
                  'It is empty. Its transactions stay, and you can open it again.',
                )
              : t('It has no transactions, so it is removed.')}
          </Text>
        ) : (
          <>
            <Text as="p" tone="mid">
              {t(
                'It still has {{amount}}. Choose where that goes. Its transactions stay.',
                { amount: format(balance) },
              )}
            </Text>
            <AccountPicker
              label={
                balance < 0 ? t('Pay it off from') : t('Move the money to')
              }
              placeholder={t('Choose an account')}
              excludedId={id}
              value={targetId}
              error={showsErrors && !target ? targetError : undefined}
              onChange={setTargetId}
            />
            {isCrossing && (
              <CategoryPicker
                label={t('Category')}
                description={t('Because one of them is off budget.')}
                placeholder={t('Choose a category')}
                value={categoryId}
                error={
                  showsErrors && categoryId === null
                    ? t('Choose a category for this money.')
                    : undefined
                }
                onChange={setCategoryId}
              />
            )}
          </>
        )}
        {error && (
          <Text as="p" tone="negative">
            {t('The account was not closed. Try again.')}
          </Text>
        )}
        {count > 0 && (
          <TextLink
            size="small"
            onPress={() => void remove().catch(() => undefined)}
          >
            {t('Delete it with its {{count}} transactions instead', {
              count,
              defaultValue_one:
                'Delete it with its {{count}} transaction instead',
            })}
          </TextLink>
        )}
      </Stack>
    </Dialog>
  );
}
