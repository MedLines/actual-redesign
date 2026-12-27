import { ApplyRuleForm } from './ApplyRuleForm';

import { useRules } from '@/data';
import { useFormDialog } from '@/navigation';

/** Runs a rule on transactions that were there before it. */
export function ApplyRuleDialog() {
  const { key, isOpen, itemId, close } = useFormDialog('apply-rule');
  const { data: rules } = useRules();
  const rule = rules?.find(({ id }) => id === itemId);
  if (!rule) return null;
  return (
    <ApplyRuleForm key={key} rule={rule} isOpen={isOpen} onClose={close} />
  );
}
