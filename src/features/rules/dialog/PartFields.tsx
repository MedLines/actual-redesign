import { useTranslation } from 'react-i18next';

import { ActionFields } from './ActionFields';
import {
  type ActionDraft,
  type ActionKind,
  newAction,
  type PartDraft,
} from './ruleDraft';

import {
  AmountField,
  Button,
  FieldLine,
  IconButton,
  NumberField,
  Select,
  Text,
} from '@/design-system';

const partKinds: readonly ActionKind[] = [
  'category',
  'payee',
  'notes',
  'prepend-notes',
  'append-notes',
];

type PartFieldsProps = {
  part: PartDraft;
  /** From 1. */
  number: number;
  errorOf: (id: string) => string | undefined;
  onChange: (part: PartDraft) => void;
  onRemove?: () => void;
};

/** One part of a split: how much it gets, and what is done with it. */
export function PartFields({
  part,
  number,
  errorOf,
  onChange,
  onRemove,
}: PartFieldsProps) {
  const { t } = useTranslation();
  const { id, method, value, actions } = part;
  const formula = part.otherOptions?.formula;
  const error = errorOf(id);
  const changeAction = (next: ActionDraft) =>
    onChange({
      ...part,
      actions: actions.map(action => (action.id === next.id ? next : action)),
    });

  return (
    <>
      <FieldLine
        label={t('Part {{number}}', { number })}
        stacksOnPhone={method === 'remainder'}
        end={
          onRemove && (
            <IconButton
              icon="close"
              label={t('Remove part {{number}}', { number })}
              size="row"
              look="quiet"
              onPress={onRemove}
            />
          )
        }
      >
        <Select
          label={t('How much')}
          isLabelHidden
          value={method}
          options={[
            { id: 'fixed-percent', label: t('Percent') },
            { id: 'fixed-amount', label: t('Amount') },
            { id: 'remainder', label: t('The rest') },
            ...(formula
              ? [{ id: 'formula', label: t('Formula') } as const]
              : []),
          ]}
          onChange={next =>
            onChange({
              ...part,
              method: next,
              value: null,
              otherOptions: undefined,
            })
          }
        />
        {method === 'fixed-percent' && (
          <NumberField
            label={t('Percent')}
            isLabelHidden
            unit="%"
            min={0}
            max={100}
            decimals={2}
            value={value}
            error={error}
            onChange={next => onChange({ ...part, value: next })}
          />
        )}
        {method === 'fixed-amount' && (
          <AmountField
            label={t('Amount')}
            isLabelHidden
            value={value}
            error={error}
            onChange={next => onChange({ ...part, value: next })}
          />
        )}
        {method === 'formula' && <Text wrap="truncate">{formula}</Text>}
      </FieldLine>
      {actions.map(action => (
        <FieldLine
          key={action.id}
          stacksOnPhone
          end={
            <IconButton
              icon="close"
              label={t('Remove this action')}
              size="row"
              look="quiet"
              onPress={() =>
                onChange({
                  ...part,
                  actions: actions.filter(
                    ({ id: other }) => other !== action.id,
                  ),
                })
              }
            />
          }
        >
          <ActionFields
            action={action}
            kinds={partKinds}
            error={errorOf(action.id)}
            onChange={changeAction}
          />
        </FieldLine>
      ))}
      <FieldLine>
        <Button
          size="small"
          icon="plus"
          onPress={() =>
            onChange({ ...part, actions: [...actions, newAction('notes')] })
          }
        >
          {t('Action')}
        </Button>
      </FieldLine>
    </>
  );
}
