import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type Account, useAccountBalances, useMoney } from '@/data';
import {
  AmountField,
  Button,
  Dialog,
  Stack,
  Text,
  TextLink,
} from '@/design-system';
import { useDayText } from '@/features/shared';
import { dayOfTimestamp } from '@/lib/dates';

type ReconcileDialogProps = {
  account: Account;
  isOpen: boolean;
  onStart: (balance: number) => void;
  onClose: () => void;
};

/** Asks what the bank says, to compare it with what is cleared here. */
export function ReconcileDialog({
  account,
  isOpen,
  onStart,
  onClose,
}: ReconcileDialogProps) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const dayText = useDayText();
  const { data: balances } = useAccountBalances();
  const cleared = balances?.get(account.id)?.cleared ?? 0;
  const [balance, setBalance] = useState<number | null>(cleared);
  const [isMissing, setIsMissing] = useState(false);
  const { last_reconciled: last, balance_current: synced } = account;

  const submit = () => {
    if (balance === null) setIsMissing(true);
    else onStart(balance);
  };
  return (
    <Dialog
      title={t('Reconcile {{name}}', { name: account.name })}
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={submit}
      actions={
        <Button variant="main" size="large" type="submit" isFullWidth>
          {t('Reconcile')}
        </Button>
      }
    >
      <Stack gap={12}>
        <AmountField
          autoFocus
          label={t('Balance your bank shows')}
          value={balance}
          error={isMissing ? t('Type an amount.') : undefined}
          onChange={next => {
            setBalance(next);
            setIsMissing(false);
          }}
        />
        {synced !== null && (
          <TextLink size="small" onPress={() => onStart(synced)}>
            {t('Use {{amount}} from the last bank sync', {
              amount: format(synced),
            })}
          </TextLink>
        )}
        <Text as="p" tone="soft">
          {last === null
            ? t('Not reconciled yet.')
            : t('Last reconciled {{day}}.', {
                day: dayText(dayOfTimestamp(Number(last))),
              })}
        </Text>
      </Stack>
    </Dialog>
  );
}
