import { useTranslation } from 'react-i18next';

import { ActionFields } from './ActionFields';
import type { RuleSectionProps } from './ConditionsSection';
import {
  type ActionDraft,
  type ActionKind,
  newAction,
  newPart,
} from './ruleDraft';
import { SplitParts } from './SplitParts';
import { ValueRow } from './ValueRow';

import { Button, Heading, Inline, Stack } from '@/design-system';

const kinds: readonly ActionKind[] = [
  'category',
  'payee',
  'notes',
  'prepend-notes',
  'append-notes',
  'split',
  'account',
  'date',
  'amount',
  'cleared',
  'delete-transaction',
];

export function ActionsSection({ draft, errorOf, onChange }: RuleSectionProps) {
  const { t } = useTranslation();
  const { actions, parts } = draft;
  const isSplit = actions.some(({ kind }) => kind === 'split');

  const changeAction = (next: ActionDraft) =>
    onChange({
      actions: actions.map(action => (action.id === next.id ? next : action)),
      ...(next.kind === 'split' &&
        parts.length === 0 && {
          parts: [newPart('fixed-percent'), newPart('remainder')],
        }),
    });
  // A transaction is split once.
  const kindsFor = ({ kind }: ActionDraft) =>
    kinds.filter(id => id !== 'split' || kind === 'split' || !isSplit);

  return (
    <Stack gap={8} as="section">
      <Heading level={3} look="label">
        {t('Do this')}
      </Heading>
      {actions.map(action => (
        <ValueRow
          key={action.id}
          removeLabel={t('Remove this action')}
          onRemove={
            actions.length > 1
              ? () =>
                  onChange({
                    actions: actions.filter(({ id }) => id !== action.id),
                  })
              : undefined
          }
        >
          <ActionFields
            action={action}
            kinds={kindsFor(action)}
            error={errorOf(action.id)}
            onChange={changeAction}
          />
        </ValueRow>
      ))}
      {isSplit && (
        <SplitParts
          parts={parts}
          errorOf={errorOf}
          onChange={next => onChange({ parts: next })}
        />
      )}
      <Inline gap={8}>
        {isSplit && (
          <Button
            size="small"
            icon="plus"
            onPress={() =>
              onChange({ parts: [...parts, newPart('fixed-amount')] })
            }
          >
            {t('Part')}
          </Button>
        )}
        <Button
          size="small"
          icon="plus"
          onPress={() =>
            onChange({ actions: [...actions, newAction('notes')] })
          }
        >
          {t('Action')}
        </Button>
      </Inline>
    </Stack>
  );
}
