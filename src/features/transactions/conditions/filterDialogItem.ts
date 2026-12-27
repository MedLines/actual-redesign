import { type ConditionFieldId, filterFields } from './conditionFields';

/** What the filter dialog is about, written into the address. */
export type FilterDialogItem =
  | { kind: 'add'; fieldId: ConditionFieldId }
  | { kind: 'edit'; index: number };

export function writeFilterDialogItem(item: FilterDialogItem): string {
  return item.kind === 'add' ? `add:${item.fieldId}` : `edit:${item.index}`;
}

export function readFilterDialogItem(
  text: string | null,
): FilterDialogItem | null {
  const [kind, value = ''] = text?.split(':') ?? [];
  if (kind === 'edit') return { kind, index: Number(value) };
  const fieldId = filterFields.find(id => id === value);
  return kind === 'add' && fieldId ? { kind, fieldId } : null;
}
