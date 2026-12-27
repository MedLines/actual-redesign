import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import type { RuleRowData } from './useRuleRows';

import { useRuleActions } from '@/data';
import { keepFocus, transactionsPath, useUndoToast } from '@/features/shared';
import { useDialog } from '@/navigation';

/** What you can do with a rule from the list. */
export function useRuleRowActions({ rule, scheduleId }: RuleRowData) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { deleteRule } = useRuleActions();
  const showUndoToast = useUndoToast();
  const { open: openRule } = useDialog('rule');
  const { open: openApplying } = useDialog('apply-rule');
  const { open: openSchedule } = useDialog('schedule');

  return {
    /** The rule of a schedule is changed through its schedule. */
    edit: () => (scheduleId ? openSchedule(scheduleId) : openRule(rule.id)),
    showMatches: () =>
      void navigate(
        transactionsPath({
          conditions: rule.conditions,
          conditionsOp: rule.conditionsOp,
        }),
      ),
    apply: () => openApplying(rule.id),
    remove: async () => {
      await keepFocus(() => deleteRule(rule.id));
      showUndoToast(t('The rule is deleted'));
    },
  };
}
