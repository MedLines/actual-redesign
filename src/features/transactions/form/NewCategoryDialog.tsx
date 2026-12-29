import { type RefObject, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FocusBack } from './FocusBack';

import {
  BudgetSourceError,
  useCategoryActions,
  useCategoryGroups,
  usePending,
} from '@/data';
import {
  Button,
  Dialog,
  Select,
  Stack,
  Text,
  TextField,
} from '@/design-system';

type NewCategoryDialogProps = {
  /** What was typed in the field. */
  startName: string;
  /** The field it was opened from. */
  field: RefObject<Element | null>;
  isOpen: boolean;
  onClose: () => void;
  onCreated: (categoryId: string) => void;
};

/** Makes a category in the middle of a transaction. It only asks for its group. */
export function NewCategoryDialog({
  startName,
  field,
  isOpen,
  onClose,
  onCreated,
}: NewCategoryDialogProps) {
  const { t } = useTranslation();
  const { data: allGroups = [] } = useCategoryGroups();
  const groups = allGroups.filter(({ hidden }) => !hidden);
  const [name, setName] = useState(startName);
  const [chosen, setChosen] = useState<string | null>(null);
  const groupId = chosen ?? groups[0]?.id ?? null;
  const { createCategory } = useCategoryActions();
  const create = usePending(createCategory);

  const submit = async () => {
    if (groupId === null || name.trim() === '') return;
    try {
      onCreated(await create.run({ name: name.trim(), group_id: groupId }));
      onClose();
    } catch {
      // What went wrong stands in the dialog.
    }
  };
  const isTaken =
    create.error instanceof BudgetSourceError &&
    create.error.code === 'duplicate-name';

  return (
    <Dialog
      title={t('New category')}
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void submit()}
      actions={
        <>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={create.isPending || name.trim() === ''}
          >
            {create.isPending ? t('Saving…') : t('Add category')}
          </Button>
        </>
      }
    >
      <FocusBack to={field} />
      <Stack gap={16}>
        <TextField
          label={t('Name')}
          value={name}
          onChange={value => {
            setName(value);
            create.reset();
          }}
          error={isTaken ? t('That name is already used here.') : undefined}
        />
        <Select
          label={t('Group')}
          value={groupId}
          options={groups.map(group => ({ id: group.id, label: group.name }))}
          onChange={setChosen}
        />
        {create.error && !isTaken && (
          <Text as="p" tone="negative">
            {t('That was not saved. Try again.')}
          </Text>
        )}
      </Stack>
    </Dialog>
  );
}
