import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PreviewList } from '../apply/PreviewList';
import { useRuleRun } from '../apply/useRuleRun';

import type { NewRule } from '@/data';
import { Button, Inline, Stack, Text } from '@/design-system';

/** The transactions a rule matches while it is being written, and the way to change them at once. */
export function RuleMatches({ rule }: { rule: NewRule }) {
  const { t } = useTranslation();
  const run = useRuleRun(rule);
  const [isOpen, setIsOpen] = useState(false);
  const { matchCount, previews = [], picked } = run;
  if (matchCount === null) return null;
  if (matchCount === 0) {
    return <Text tone="mid">{t('Matches nothing yet')}</Text>;
  }
  return (
    <Stack gap={12}>
      <Inline justify="between">
        <Text tone="mid">
          {previews.length === 0
            ? t('Matches {{count}} transactions, all as they should be', {
                count: matchCount,
                defaultValue_one:
                  'Matches {{count}} transaction, as it should be',
              })
            : t('Matches {{count}} transactions, {{changed}} would change', {
                count: matchCount,
                changed: previews.length,
                defaultValue_one:
                  'Matches {{count}} transaction, {{changed}} would change',
              })}
        </Text>
        {previews.length > 0 && (
          <Button size="small" onPress={() => setIsOpen(!isOpen)}>
            {isOpen ? t('Hide') : t('Show')}
          </Button>
        )}
      </Inline>
      {isOpen && previews.length > 0 && (
        <>
          <PreviewList run={run} />
          <div>
            <Button
              isDisabled={picked.length === 0 || run.run.isPending}
              onPress={() => void run.run.run()}
            >
              {t('Change {{count}} transactions now', {
                count: picked.length,
                defaultValue_one: 'Change {{count}} transaction now',
              })}
            </Button>
          </div>
        </>
      )}
    </Stack>
  );
}
