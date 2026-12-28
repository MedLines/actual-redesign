import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import {
  useAccountActions,
  useAccountGroups,
  useHasBanks,
  usePending,
} from '@/data';
import {
  AmountField,
  Button,
  Checkbox,
  Dialog,
  TextField,
} from '@/design-system';
import { useUndoToast } from '@/features/shared';
import { paths } from '@/navigation';

type AddAccountFormProps = {
  groupId: string | null;
  startsOffBudget: boolean;
  isOpen: boolean;
  onClose: () => void;
};

export function AddAccountForm({
  groupId,
  startsOffBudget,
  isOpen,
  onClose,
}: AddAccountFormProps) {
  const { t } = useTranslation();
  const hasBanks = useHasBanks();
  const navigate = useNavigate();
  const { data: groups = [] } = useAccountGroups();
  const { createAccount } = useAccountActions();
  const undoToast = useUndoToast();
  const [name, setName] = useState('');
  const [balance, setBalance] = useState<number | null>(0);
  const [isOffBudget, setIsOffBudget] = useState(startsOffBudget);
  const group = groups.find(({ id }) => id === groupId);
  const newName = name.trim();
  const add = usePending(() =>
    createAccount(
      {
        name: newName,
        offbudget: isOffBudget,
        account_group_id: group?.id ?? null,
      },
      balance ?? 0,
    ),
  );

  const submit = async () => {
    if (!newName) return;
    const id = await add.run();
    undoToast(t('{{name}} added', { name: newName }));
    void navigate(paths.account(id), { replace: true });
  };

  return (
    <Dialog
      title={
        group
          ? t('Add account to {{group}}', { group: group.name })
          : t('Add account')
      }
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => {
        // What went wrong stands at the field.
        submit().catch(() => undefined);
      }}
      actions={
        <>
          {hasBanks && (
            <Button size="large" href={paths.banks()}>
              {t('Link a bank instead')}
            </Button>
          )}
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={!newName || add.isPending}
          >
            {add.isPending ? t('Adding…') : t('Add account')}
          </Button>
        </>
      }
    >
      <TextField
        label={t('Name')}
        value={name}
        onChange={setName}
        error={
          add.error ? t('The account was not added. Try again.') : undefined
        }
        autoFocus
      />
      <AmountField label={t('Balance')} value={balance} onChange={setBalance} />
      <Checkbox isSelected={isOffBudget} onChange={setIsOffBudget}>
        {t('Off budget, for loans, pensions and property')}
      </Checkbox>
    </Dialog>
  );
}
