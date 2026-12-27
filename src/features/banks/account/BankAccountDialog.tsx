import { useTranslation } from 'react-i18next';

import { FlushRows } from '../FlushRows';

import { BankFieldRows } from './BankFieldRows';
import { useBankFields } from './useBankFields';
import { useBankOptions } from './useBankOptions';

import type { Account } from '@/data';
import {
  Button,
  Dialog,
  SettingRow,
  Switch,
  Text,
  toast,
} from '@/design-system';
import { useDialog } from '@/navigation';

type BankAccountDialogProps = {
  account: Account;
  isOpen: boolean;
  onClose: () => void;
};

/** What a sync brings in for one account. */
export function BankAccountDialog({
  account: { id, name, bankName, mask },
  isOpen,
  onClose,
}: BankAccountDialogProps) {
  const { t } = useTranslation();
  const options = useBankOptions(id);
  const fields = useBankFields(id);
  const unlink = useDialog('unlink-bank');
  const hasTransactions = options.isOn('transactions');
  const rows = [
    { option: 'pending', label: t('Import pending transactions') },
    { option: 'notes', label: t('Import transaction notes') },
    { option: 'deleted', label: t('Import deleted transactions again') },
    {
      option: 'dates',
      label: t('Update dates'),
      description: t('The date from the bank replaces yours'),
    },
  ] as const;

  const submit = async () => {
    await fields.save();
    await options.save();
    toast({ text: t('{{name}} is saved', { name }) });
    onClose();
  };
  return (
    <Dialog
      title={name}
      size="medium"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void submit()}
      actions={
        <>
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={options.isPending}
          >
            {options.isPending ? t('Saving…') : t('Save')}
          </Button>
          <Button size="large" tone="danger" onPress={() => unlink.open(id)}>
            {t('Unlink')}
          </Button>
        </>
      }
    >
      <Text as="p" tone="mid">
        {mask
          ? t('{{bank}}, ending in {{mask}}', { bank: bankName, mask })
          : bankName}
      </Text>
      <FlushRows>
        <BankFieldRows fields={fields} isDisabled={!hasTransactions} />
        {rows.map(({ option, label, ...row }) => (
          <SettingRow key={option} label={label} {...row}>
            <Switch
              label={label}
              isSelected={hasTransactions && options.isOn(option)}
              isDisabled={!hasTransactions}
              onChange={isOn => options.set(option, isOn)}
            />
          </SettingRow>
        ))}
        <SettingRow
          label={t('Investment account')}
          description={t('Only the balance comes in')}
        >
          <Switch
            label={t('Investment account')}
            isSelected={!hasTransactions}
            onChange={isOn => options.set('transactions', !isOn)}
          />
        </SettingRow>
      </FlushRows>
    </Dialog>
  );
}
