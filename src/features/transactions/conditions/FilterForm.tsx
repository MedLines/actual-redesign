import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { changeComparison } from './changeComparison';
import {
  comparisonsFor,
  type ConditionDraft,
  fieldIdOf,
  isConditionComplete,
} from './conditionFields';
import { ConditionValue } from './ConditionValue';
import { useConditionNames } from './useConditionNames';

import type { RuleCondition } from '@/data';
import { Button, Dialog, Select, Stack } from '@/design-system';

type FilterFormProps = {
  /** The filter to start from, a fresh one or one that is on. */
  condition: ConditionDraft;
  isOpen: boolean;
  onClose: () => void;
  onSave: (condition: RuleCondition) => void;
  /** Given for a filter that is on. */
  onRemove?: () => void;
};

/** Makes or changes one filter. */
export function FilterForm({
  condition,
  isOpen,
  onClose,
  onSave,
  onRemove,
}: FilterFormProps) {
  const { t } = useTranslation();
  const { fieldName, comparisonName } = useConditionNames();
  const [draft, setDraft] = useState(condition);
  const [isMissingValue, setIsMissingValue] = useState(false);
  const name = fieldName(fieldIdOf(draft));
  const comparisons = comparisonsFor(draft.field);

  const save = () => {
    if (isConditionComplete(draft)) onSave(draft);
    else setIsMissingValue(true);
  };
  const change = (next: ConditionDraft) => {
    setDraft(next);
    setIsMissingValue(false);
  };

  return (
    <Dialog
      title={
        onRemove
          ? t('Change the {{field}} filter', { field: name.toLowerCase() })
          : t('Filter by {{field}}', { field: name.toLowerCase() })
      }
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={save}
      size="medium"
      actions={
        <>
          {onRemove && (
            <Button size="large" tone="danger" onPress={onRemove}>
              {t('Remove')}
            </Button>
          )}
          <Button variant="main" size="large" type="submit">
            {onRemove ? t('Save') : t('Add filter')}
          </Button>
        </>
      }
    >
      <Stack gap={12}>
        {comparisons.length > 1 && (
          <Select
            label={name}
            value={draft.op}
            options={comparisons.map(op => ({
              id: op,
              label: comparisonName(op, draft.field),
            }))}
            onChange={op => change(changeComparison(draft, op))}
          />
        )}
        <ConditionValue
          key={draft.op}
          label={name}
          condition={draft}
          autoFocus
          error={isMissingValue ? t('Choose or type a value') : undefined}
          onChange={value => change({ ...draft, value })}
        />
      </Stack>
    </Dialog>
  );
}
