import { useEffect, useState } from 'react';

import { budgetDialogs } from '../shared/budgetDialogs';

import { DeleteDialog } from './DeleteDialog';

import { useCategoryActions, useCategoryGroups } from '@/data';
import { useFormDialog } from '@/navigation';

/** Finds out whether deleting has to ask where the money goes, then asks. */
export function DeleteDialogHost() {
  const { key, isOpen, itemId, close } = useFormDialog(budgetDialogs.remove);
  const { data: groups = [] } = useCategoryGroups();
  const { mustTransferCategories } = useCategoryActions();
  const [answer, setAnswer] = useState<{ id: string; mustMove: boolean }>();

  const group = groups.find(({ id }) => id === itemId);
  const category = groups
    .flatMap(({ categories }) => categories)
    .find(({ id }) => id === itemId);
  const item = group ?? category;
  const ids = group
    ? group.categories.map(({ id }) => id).join()
    : (category?.id ?? '');

  useEffect(() => {
    if (!itemId || !isOpen) return;
    let isCurrent = true;
    const categoryIds = ids === '' ? [] : ids.split(',');
    void mustTransferCategories(categoryIds).then(mustMove => {
      if (isCurrent) setAnswer({ id: itemId, mustMove });
    });
    return () => {
      isCurrent = false;
    };
  }, [ids, isOpen, itemId, mustTransferCategories]);

  if (!item || answer?.id !== item.id) return null;
  return (
    <DeleteDialog
      key={key}
      item={item}
      isGroup={group !== undefined}
      mustMove={answer.mustMove}
      isOpen={isOpen}
      onClose={close}
    />
  );
}
