import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useMergePayees } from './useMergePayees';
import type { PayeeWithTotals } from './usePayeeTotals';

import { usePending } from '@/data';
import { Button, Checkbox, ChoiceList, Dialog } from '@/design-system';
import { useUndoToast } from '@/features/shared';

type MergePayeesDialogProps = {
  payees: readonly PayeeWithTotals[];
  isOpen: boolean;
  onClose: () => void;
  onMerged: (id: string) => void;
};

export function MergePayeesDialog({
  payees,
  isOpen,
  onClose,
  onMerged,
}: MergePayeesDialogProps) {
  const { t } = useTranslation();
  const merge = usePending(useMergePayees());
  const showUndoToast = useUndoToast();
  const [choices] = useState(() =>
    [...payees].sort((a, b) => b.count - a.count),
  );
  const [targetId, setTargetId] = useState(choices[0]?.id ?? '');
  const [learnsNames, setLearnsNames] = useState(true);
  const target = choices.find(({ id }) => id === targetId);
  if (!target) return null;

  const submit = async () => {
    const others = choices.filter(({ id }) => id !== target.id);
    await merge.run(target, others, learnsNames);
    onClose();
    onMerged(target.id);
    showUndoToast(
      t('{{count}} payees are now {{name}}', {
        count: choices.length,
        name: target.name,
      }),
    );
  };

  return (
    <Dialog
      title={t('Merge {{count}} payees', { count: choices.length })}
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void submit()}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isDisabled={merge.isPending}
        >
          {merge.isPending ? t('Merging…') : t('Merge')}
        </Button>
      }
    >
      <ChoiceList
        label={t('Which name should stay?')}
        value={targetId}
        onChange={setTargetId}
        choices={choices.map(({ id, name, count }) => ({
          id,
          label: name,
          description:
            count === 0
              ? t('Never used')
              : t('{{count}} payments', {
                  count,
                  defaultValue_one: '{{count}} payment',
                }),
        }))}
      />
      <Checkbox isSelected={learnsNames} onChange={setLearnsNames}>
        {t('Do the same with new transactions')}
      </Checkbox>
    </Dialog>
  );
}
