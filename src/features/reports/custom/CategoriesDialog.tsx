import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PickDialog, type PickGroup } from '../settings/PickDialog';

import type { NewCustomReport } from '@/data';
import { Inline, Stack, Switch, Text } from '@/design-system';

type Extras = Pick<
  NewCustomReport,
  'showHiddenCategories' | 'showOffBudget' | 'showUncategorized'
> & { hasTransfers: boolean };

type CategoriesDialogProps = {
  groups: readonly PickGroup[];
  value: readonly string[];
  extras: Extras;
  isOpen: boolean;
  onClose: () => void;
  onSave: (ids: string[], extras: Extras) => void;
};

/** Ticks the categories of a report, with what counts beside them. */
export function CategoriesDialog({
  extras,
  onSave,
  ...dialog
}: CategoriesDialogProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<Extras>({
    showHiddenCategories: extras.showHiddenCategories,
    showOffBudget: extras.showOffBudget,
    showUncategorized: extras.showUncategorized,
    hasTransfers: extras.hasTransfers,
  });
  const switches = [
    { id: 'showHiddenCategories', label: t('Hidden categories') },
    { id: 'showOffBudget', label: t('Off budget accounts') },
    { id: 'showUncategorized', label: t('Uncategorized') },
    { id: 'hasTransfers', label: t('Transfers') },
  ] as const;
  return (
    <PickDialog
      {...dialog}
      title={t('Categories')}
      onSave={ids => onSave(ids, draft)}
    >
      <Stack gap={16}>
        {switches.map(({ id, label }) => (
          <Inline key={id} justify="between">
            <Text>{label}</Text>
            <Switch
              label={label}
              isSelected={draft[id]}
              onChange={isOn => setDraft({ ...draft, [id]: isOn })}
            />
          </Inline>
        ))}
      </Stack>
    </PickDialog>
  );
}
