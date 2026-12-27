import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { ActionsSection } from './ActionsSection';
import { ConditionsSection } from './ConditionsSection';
import { type RuleDraft, ruleFromDraft, unfinishedIn } from './ruleDraft';
import { RuleMatches } from './RuleMatches';

import { type RuleStage, usePending, useRuleActions } from '@/data';
import {
  Button,
  Dialog,
  Inline,
  Segmented,
  Stack,
  Text,
  theme,
} from '@/design-system';
import { keepFocus, useUndoToast } from '@/features/shared';

// One line has its place while it is counted, with or without a button in it.
const matchesClass = css({
  display: 'grid',
  alignItems: 'center',
  minHeight: theme.space[32],
});

type RuleEditorProps = {
  /** Without it the rule is new. */
  ruleId: string | null;
  initialDraft: () => RuleDraft;
  isOpen: boolean;
  onClose: () => void;
};

type StageId = 'first' | 'then' | 'last';
const stages: Record<StageId, RuleStage> = {
  first: 'pre',
  then: null,
  last: 'post',
};

export function RuleEditor({
  ruleId,
  initialDraft,
  isOpen,
  onClose,
}: RuleEditorProps) {
  const { t } = useTranslation();
  const { createRule, updateRule, deleteRule } = useRuleActions();
  const showUndoToast = useUndoToast();
  const [draft, setDraft] = useState(initialDraft);
  const [showsErrors, setShowsErrors] = useState(false);
  const unfinished = unfinishedIn(draft);
  const rule = ruleFromDraft(draft);
  const stage: StageId =
    draft.stage === 'pre' ? 'first' : draft.stage === 'post' ? 'last' : 'then';

  const change = (changes: Partial<RuleDraft>) => {
    setDraft(current => ({ ...current, ...changes }));
    setShowsErrors(false);
  };
  const errorOf = (id: string) =>
    showsErrors && unfinished.has(id)
      ? t('Choose or type something here.')
      : undefined;
  const save = usePending(async () => {
    if (!rule) {
      setShowsErrors(true);
      return;
    }
    if (ruleId) await updateRule({ ...rule, id: ruleId });
    else await createRule(rule);
    onClose();
    showUndoToast(ruleId ? t('The rule is saved') : t('The rule is added'));
  });
  const remove = async (id: string) => {
    onClose();
    await keepFocus(() => deleteRule(id));
    showUndoToast(t('The rule is deleted'));
  };

  return (
    <Dialog
      title={ruleId ? t('Edit rule') : t('Add rule')}
      size="large"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void save.run()}
      actions={
        <>
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={save.isPending}
          >
            {t('Save')}
          </Button>
          {ruleId && (
            <Button
              size="large"
              tone="danger"
              onPress={() => void remove(ruleId)}
            >
              {t('Delete')}
            </Button>
          )}
        </>
      }
    >
      <Stack gap={24}>
        <ConditionsSection draft={draft} errorOf={errorOf} onChange={change} />
        <ActionsSection draft={draft} errorOf={errorOf} onChange={change} />
        <Stack gap={8}>
          <Inline justify="between">
            <Text size="small" weight="medium" tone="soft">
              {t('Runs')}
            </Text>
            <Segmented<StageId>
              label={t('Runs')}
              value={stage}
              choices={[
                { id: 'first', label: t('First') },
                { id: 'then', label: t('Then') },
                { id: 'last', label: t('Last') },
              ]}
              onChange={id => change({ stage: stages[id] })}
            />
          </Inline>
          <Text as="p" size="small" tone="soft">
            {t('First tidies the names, Then sorts, Last finishes off.')}
          </Text>
        </Stack>
        <div className={matchesClass}>
          {rule ? (
            <RuleMatches rule={rule} />
          ) : (
            <Text tone="mid">{t('Matches nothing yet')}</Text>
          )}
        </div>
      </Stack>
    </Dialog>
  );
}
