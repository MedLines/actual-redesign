import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCurrentBudget, useFileActions } from '@/data';
import { SettingRow, TextField, toast } from '@/design-system';

export function BudgetNameRow() {
  const { t } = useTranslation();
  const { data: budget } = useCurrentBudget();
  const { renameBudget } = useFileActions();
  const [draft, setDraft] = useState<string | null>(null);
  if (!budget?.id) return null;
  const { id, name } = budget;

  const save = async () => {
    const newName = (draft ?? name).trim();
    if (newName && newName !== name) {
      await renameBudget(id, newName);
      toast({
        text: t('Budget renamed'),
        action: {
          label: t('Undo'),
          onPress: () => void renameBudget(id, name),
        },
      });
    }
    setDraft(null);
  };
  return (
    <SettingRow label={t('Name')}>
      <TextField
        label={t('Name')}
        isLabelHidden
        value={draft ?? name}
        onChange={setDraft}
        onCommit={() => void save()}
      />
    </SettingRow>
  );
}
