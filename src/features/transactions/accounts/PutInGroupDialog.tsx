import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { AccountDialogProps } from './AccountDialogProps';

import {
  BudgetSourceError,
  useAccountActions,
  useAccountGroups,
  useBatch,
  usePending,
} from '@/data';
import { Button, ChoiceList, Dialog, Stack, TextField } from '@/design-system';
import { useUndoToast } from '@/features/shared';

const NONE = 'none';

/** Puts an account in a group, in a new one, or in none. */
export function PutInGroupDialog({
  account,
  isOpen,
  onClose,
}: AccountDialogProps) {
  const { t } = useTranslation();
  const { data: groups } = useAccountGroups();
  const { updateAccount, createAccountGroup } = useAccountActions();
  const { batchBudgetUpdates } = useBatch();
  const showUndoToast = useUndoToast();
  const [choice, setChoice] = useState(account.account_group_id ?? NONE);
  const [name, setName] = useState('');
  const newName = name.trim();

  const { run, isPending, error, reset } = usePending(() =>
    batchBudgetUpdates(async () => {
      const chosenId = choice === NONE ? null : choice;
      const groupId = newName
        ? await createAccountGroup({ name: newName })
        : chosenId;
      await updateAccount(account.id, { account_group_id: groupId });
    }),
  );
  const isTaken =
    error instanceof BudgetSourceError && error.code === 'duplicate-name';

  const save = async () => {
    await run();
    onClose();
    const group = newName || groups?.find(({ id }) => id === choice)?.name;
    showUndoToast(
      group
        ? t('{{name}} is in {{group}}', { name: account.name, group })
        : t('{{name}} is not in a group', { name: account.name }),
    );
  };
  return (
    <Dialog
      title={t('Group for {{name}}', { name: account.name })}
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void save().catch(() => undefined)}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isFullWidth
          isDisabled={isPending}
        >
          {isPending ? t('Saving…') : t('Save')}
        </Button>
      }
    >
      <Stack gap={12}>
        <ChoiceList
          label={t('Group')}
          value={choice}
          choices={[
            ...(groups ?? []).map(group => ({
              id: group.id,
              label: group.name,
            })),
            { id: NONE, label: t('No group') },
          ]}
          onChange={setChoice}
        />
        <TextField
          label={t('Or a new group')}
          value={name}
          error={
            error
              ? isTaken
                ? t('This name is already in use. Choose another one.')
                : t('The group was not saved. Try again.')
              : undefined
          }
          onChange={value => {
            reset();
            setName(value);
          }}
        />
      </Stack>
    </Dialog>
  );
}
