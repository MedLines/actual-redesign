import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  type NewRule,
  usePending,
  useRuleActions,
  useRulePreview,
} from '@/data';
import { useUndoToast } from '@/features/shared';

/** Old transactions a rule would change, which of them are picked, and the way to change them. */
export function useRuleRun(rule: NewRule) {
  const { t } = useTranslation();
  const { data: matches } = useRulePreview(rule);
  const { applyRule } = useRuleActions();
  const showUndoToast = useUndoToast();
  const [skippedIds, setSkippedIds] = useState<ReadonlySet<string>>(new Set());

  const previews = matches?.filter(
    ({ changes, deletes }) => deletes || Object.keys(changes).length > 0,
  );
  const picked = (previews ?? []).filter(
    ({ transactionId }) => !skippedIds.has(transactionId),
  );
  const run = usePending(async () => {
    await applyRule(
      rule,
      picked.map(({ transactionId }) => transactionId),
    );
    showUndoToast(
      t('The rule changed {{count}} transactions', {
        count: picked.length,
        defaultValue_one: 'The rule changed {{count}} transaction',
      }),
    );
  });

  return {
    /** How many it matches, also those that are already as it wants them. */
    matchCount: matches?.length ?? null,
    previews,
    picked,
    toggle: (id: string, isPicked: boolean) => {
      const next = new Set(skippedIds);
      if (isPicked) next.delete(id);
      else next.add(id);
      setSkippedIds(next);
    },
    toggleAll: (isPicked: boolean) =>
      setSkippedIds(
        new Set(
          isPicked ? [] : previews?.map(({ transactionId }) => transactionId),
        ),
      ),
    run,
  };
}

export type RuleRun = ReturnType<typeof useRuleRun>;
