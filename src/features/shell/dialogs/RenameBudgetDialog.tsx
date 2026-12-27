import { useTranslation } from 'react-i18next';

import { useCurrentBudget, useFileActions } from '@/data';
import { toast } from '@/design-system';
import { NameDialog } from '@/features/shared';
import { useFormDialog } from '@/navigation';

export function RenameBudgetDialog() {
  const { t } = useTranslation();
  const { key, isOpen, close } = useFormDialog('rename-budget');
  const { data: budget } = useCurrentBudget();
  const { renameBudget } = useFileActions();
  if (!budget?.id) return null;
  const { id, name: oldName } = budget;

  const save = async (name: string) => {
    await renameBudget(id, name);
    toast({
      text: t('Budget renamed'),
      action: {
        label: t('Undo'),
        onPress: () => void renameBudget(id, oldName),
      },
    });
  };
  return (
    <NameDialog
      key={key}
      title={t('Rename budget')}
      savedName={oldName}
      submitLabel={t('Rename')}
      isOpen={isOpen}
      onSave={save}
      onClose={close}
    />
  );
}
