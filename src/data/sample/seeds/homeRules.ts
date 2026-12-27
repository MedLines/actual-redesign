import type { NewRule, RuleCondition } from '../../types';
import { createId } from '../collections';
import type { BudgetDocument } from '../document';
import { PayeeNames } from '../transactions/payeeNames';

const categoryByPayee: Record<string, string> = {
  Lidl: 'groceries',
  Canteen: 'lunch-at-work',
  'Kiosk 9': 'coffee',
  'Souk El Rahma': 'groceries',
  'Bean Yard': 'coffee',
  'Tandoor House': 'eating-out',
  'Green Barrow': 'groceries',
  Fishmonger: 'groceries',
  'Pide & Co': 'eating-out',
  'Noodle Bar': 'eating-out',
  'Office dinner': 'eating-out',
  'Falafel van': 'lunch-at-work',
};

export function withHomeRules(document: BudgetDocument): BudgetDocument {
  const payees = new PayeeNames(document);
  const when = (
    conditions: RuleCondition[],
    actions: NewRule['actions'],
    stage: NewRule['stage'] = null,
  ): NewRule => ({ stage, conditionsOp: 'and', conditions, actions });

  const rules: NewRule[] = [
    when(
      [{ field: 'imported_payee', op: 'contains', value: 'shell' }],
      [{ op: 'set', field: 'payee', value: payees.idFor('Shell') }],
      'pre',
    ),
    when(
      [{ field: 'payee', op: 'contains', value: 'Kiosk' }],
      [{ op: 'set', field: 'payee', value: payees.idFor('Kiosk 9') }],
      'pre',
    ),
    ...Object.entries(categoryByPayee).map(([payee, category]) =>
      when(
        [{ field: 'payee', op: 'is', value: payees.idFor(payee) }],
        [{ op: 'set', field: 'category', value: category }],
      ),
    ),
    when(
      [
        { field: 'payee', op: 'contains', value: 'bakery' },
        { field: 'amount', op: 'lt', value: 1500, options: { outflow: true } },
      ],
      [{ op: 'set', field: 'category', value: 'coffee' }],
    ),
    when(
      [
        { field: 'category', op: 'is', value: 'gifts' },
        { field: 'date', op: 'gt', value: '2026-11-30' },
      ],
      [{ op: 'append-notes', value: ' #christmas' }],
      'post',
    ),
  ];
  return {
    ...document,
    rules: rules.map(rule => ({ ...rule, id: createId() })),
  };
}
