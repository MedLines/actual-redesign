import { useTranslation } from 'react-i18next';

import {
  draftFromRule,
  newAction,
  newConditionDraft,
  newRuleDraft,
  type RuleDraft,
} from './ruleDraft';
import { RuleEditor } from './RuleEditor';

import { type Transaction, useRules } from '@/data';
import { Dialog, Text } from '@/design-system';
import { type PayeeWithTotals, usePayeeTotals } from '@/features/payees';
import { useFormDialog } from '@/navigation';

const PAYEE = 'payee:';
const FROM = 'from:';

function draftForPayees(
  payeeIds: readonly string[],
  category: string | null,
): RuleDraft {
  const [first] = payeeIds;
  return newRuleDraft({
    ...(first && {
      conditions: [
        newConditionDraft(
          payeeIds.length === 1
            ? { field: 'payee', op: 'is', value: first }
            : { field: 'payee', op: 'oneOf', value: [...payeeIds] },
        ),
      ],
    }),
    actions: [{ ...newAction('category'), value: category ?? undefined }],
  });
}

/** The start of a new rule, from the item in the address. */
function draftForItem(
  item: string | null,
  payees: readonly PayeeWithTotals[],
): RuleDraft {
  if (item?.startsWith(PAYEE)) {
    const payee = payees.find(({ id }) => id === item.slice(PAYEE.length));
    return draftForPayees(
      payee ? [payee.id] : [],
      payee?.usualCategory ?? null,
    );
  }
  if (item?.startsWith(FROM)) {
    const ids = new Set(item.slice(FROM.length).split(','));
    const chosen: Transaction[] = payees
      .flatMap(({ transactions }) => transactions)
      .filter(({ id }) => ids.has(id));
    return draftForPayees(
      [...new Set(chosen.flatMap(({ payee }) => payee ?? []))],
      chosen.find(({ category }) => category !== null)?.category ?? null,
    );
  }
  return newRuleDraft();
}

/** Adds a rule or changes one, wherever `useDialog('rule')` opens it. */
export function RuleDialog() {
  const { t } = useTranslation();
  const { key, isOpen, itemId, close } = useFormDialog('rule');
  const { data: rules } = useRules();
  const { data: payees } = usePayeeTotals();
  if (!rules || !payees) return null;

  const isNew =
    itemId === null || itemId.startsWith(PAYEE) || itemId.startsWith(FROM);
  const rule = rules.find(({ id }) => id === itemId);
  if (!isNew && !rule) {
    return (
      <Dialog title={t('Edit rule')} isOpen={isOpen} onOpenChange={close}>
        <Text as="p" tone="mid">
          {t('This rule does not exist anymore.')}
        </Text>
      </Dialog>
    );
  }
  return (
    <RuleEditor
      key={key}
      ruleId={rule?.id ?? null}
      initialDraft={() =>
        rule ? draftFromRule(rule) : draftForItem(itemId, payees)
      }
      isOpen={isOpen}
      onClose={close}
    />
  );
}
