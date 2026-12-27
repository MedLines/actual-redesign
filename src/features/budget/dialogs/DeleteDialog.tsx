import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { focusRow, neighborOf } from '../shared/focusAfterDelete';

import { useOpener } from './useOpener';

import {
  BudgetSourceError,
  type Category,
  type CategoryGroup,
  useCategoryActions,
  useCategoryGroups,
  usePending,
} from '@/data';
import { Button, Dialog, Select, Text } from '@/design-system';
import { useUndoToast } from '@/features/shared';

type DeleteDialogProps = {
  item: Category | CategoryGroup;
  isGroup: boolean;
  /** Its transactions and budgets need another category. */
  mustMove: boolean;
  isOpen: boolean;
  onClose: () => void;
};

/** Asks before a group or a category goes away, and where what is in it goes. */
export function DeleteDialog({
  item,
  isGroup,
  mustMove,
  isOpen,
  onClose,
}: DeleteDialogProps) {
  const { t } = useTranslation();
  const opener = useOpener();
  const sayDone = useUndoToast();
  const { deleteCategory, deleteCategoryGroup } = useCategoryActions();
  const remove = usePending(isGroup ? deleteCategoryGroup : deleteCategory);
  const { data: groups = [] } = useCategoryGroups();
  const [targetId, setTargetId] = useState<string | null>(null);
  const [needsTarget, setNeedsTarget] = useState(false);

  const targets = groups
    .filter(group => group.is_income === item.is_income && group.id !== item.id)
    .map(group => ({
      id: group.id,
      label: group.name,
      options: group.categories
        .filter(({ id, hidden }) => id !== item.id && !hidden)
        .map(({ id, name }) => ({ id, label: name })),
    }))
    .filter(({ options }) => options.length > 0);
  const hasNoTarget = mustMove && targets.length === 0;

  const submit = async () => {
    if (mustMove && targetId === null) {
      setNeedsTarget(true);
      return;
    }
    const neighbor = neighborOf(item.id, groups);
    try {
      await remove.run(item.id, targetId ?? undefined);
    } catch {
      return;
    }
    sayDone(t('{{name}} is deleted', { name: item.name }));
    onClose();
    focusRow(neighbor);
  };

  const explanation = () => {
    if (hasNoTarget) {
      return t('Add another category first, so its transactions have a place.');
    }
    if (mustMove) {
      return t('Its transactions and budgets move to another category.');
    }
    return isGroup
      ? t('Nothing is budgeted or spent in this group.')
      : t('Nothing is budgeted or spent in this category.');
  };
  const problem = () => {
    if (!remove.error) return undefined;
    return remove.error instanceof BudgetSourceError &&
      remove.error.code === 'last-income-group'
      ? t('A budget needs one income group.')
      : t('It was not deleted. Try again.');
  };

  return (
    <Dialog
      title={t('Delete {{name}}?', { name: item.name })}
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void submit()}
      anchorRef={opener}
      actions={
        <>
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={remove.isPending || hasNoTarget}
          >
            {remove.isPending ? t('Deleting…') : t('Delete')}
          </Button>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
        </>
      }
    >
      <Text as="p" tone="mid">
        {problem() ?? explanation()}
      </Text>
      {mustMove && targets.length > 0 && (
        <Select
          label={t('Move to')}
          value={targetId}
          groups={targets}
          placeholder={t('Choose a category')}
          onChange={id => {
            setTargetId(id);
            setNeedsTarget(false);
          }}
          error={needsTarget ? t('Choose where they go.') : undefined}
        />
      )}
    </Dialog>
  );
}
