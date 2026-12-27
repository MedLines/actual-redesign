import type { ConditionDraft } from './conditionFields';

export type ValueFieldProps = {
  /** The name of the field, for screen readers and inside an empty box. */
  label: string;
  condition: ConditionDraft;
  error?: string;
  autoFocus?: boolean;
  onChange: (value: ConditionDraft['value']) => void;
};
