import { useTranslation } from 'react-i18next';

import { newConditionDraft, type RuleDraft } from './ruleDraft';
import { ValueRow } from './ValueRow';

import { Button, Heading, Inline, Select, Stack } from '@/design-system';
import { ConditionEditor } from '@/features/transactions';

export type RuleSectionProps = {
  draft: RuleDraft;
  /** What is wrong with the condition or action that has this id. */
  errorOf: (id: string) => string | undefined;
  onChange: (changes: Partial<RuleDraft>) => void;
};

export function ConditionsSection({
  draft,
  errorOf,
  onChange,
}: RuleSectionProps) {
  const { t } = useTranslation();
  const { conditions, conditionsOp } = draft;
  return (
    <Stack gap={8} as="section">
      <Inline justify="between">
        <Heading level={3} look="label">
          {t('When')}
        </Heading>
        {conditions.length > 1 && (
          <Select
            label={t('How many have to be true')}
            isLabelHidden
            look="quiet"
            value={conditionsOp}
            options={[
              { id: 'and', label: t('All of these') },
              { id: 'or', label: t('Any of these') },
            ]}
            onChange={next => onChange({ conditionsOp: next })}
          />
        )}
      </Inline>
      {conditions.map(({ id, condition }) => (
        <ValueRow
          key={id}
          removeLabel={t('Remove this condition')}
          onRemove={
            conditions.length > 1
              ? () =>
                  onChange({
                    conditions: conditions.filter(other => other.id !== id),
                  })
              : undefined
          }
        >
          <ConditionEditor
            condition={condition}
            error={errorOf(id)}
            onChange={next =>
              onChange({
                conditions: conditions.map(other =>
                  other.id === id ? { id, condition: next } : other,
                ),
              })
            }
          />
        </ValueRow>
      ))}
      <div>
        <Button
          size="small"
          icon="plus"
          onPress={() =>
            onChange({ conditions: [...conditions, newConditionDraft()] })
          }
        >
          {t('Condition')}
        </Button>
      </div>
    </Stack>
  );
}
