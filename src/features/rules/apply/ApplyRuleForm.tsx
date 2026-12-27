import { useTranslation } from 'react-i18next';

import { RuleSentence } from '../text/RuleSentence';

import { PreviewList } from './PreviewList';
import { useRuleRun } from './useRuleRun';

import type { Rule } from '@/data';
import { Button, Dialog, Text } from '@/design-system';

type ApplyRuleFormProps = {
  rule: Rule;
  isOpen: boolean;
  onClose: () => void;
};

export function ApplyRuleForm({ rule, isOpen, onClose }: ApplyRuleFormProps) {
  const { t } = useTranslation();
  const run = useRuleRun(rule);
  const { previews, picked } = run;
  const hasNothing = previews?.length === 0;
  const submit = async () => {
    await run.run.run();
    onClose();
  };
  return (
    <Dialog
      title={t('Run on old transactions')}
      size="medium"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={hasNothing ? onClose : () => void submit()}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isDisabled={!hasNothing && (picked.length === 0 || run.run.isPending)}
        >
          {hasNothing
            ? t('Done')
            : t('Change {{count}} transactions', {
                count: picked.length,
                defaultValue_one: 'Change {{count}} transaction',
              })}
        </Button>
      }
    >
      <Text as="p" tone="mid">
        <RuleSentence rule={rule} />
      </Text>
      {hasNothing ? (
        <Text as="p" tone="soft">
          {t('Every transaction it matches is already the way it should be.')}
        </Text>
      ) : (
        <PreviewList run={run} />
      )}
    </Dialog>
  );
}
