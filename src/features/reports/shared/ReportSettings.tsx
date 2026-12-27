import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { Card, Heading, media, Stack, Text, theme } from '@/design-system';

type ReportSettingsProps = {
  explanation: string;
  /** `SettingRow`s. */
  children?: ReactNode;
};

const headingClass = css({
  paddingInline: theme.space[20],
  paddingBlock: `${theme.space[8]} ${theme.space[4]}`,
  [media.phone]: { paddingInline: theme.space[16] },
});
const explanationClass = css({
  paddingBlock: theme.space[12],
  paddingInline: theme.space[20],
  [media.phone]: { paddingInline: theme.space[16] },
});

/** The card beside a report: what sets it, and how its numbers come about. */
export function ReportSettings({ explanation, children }: ReportSettingsProps) {
  const { t } = useTranslation();
  return (
    <Card inset="rows" isStretched>
      {children && (
        <>
          <div className={headingClass}>
            <Heading level={2}>{t('Settings')}</Heading>
          </div>
          {children}
        </>
      )}
      <div className={explanationClass}>
        <Stack gap={8}>
          <Heading level={2}>{t('How it is worked out')}</Heading>
          <Text as="p" tone="mid">
            {explanation}
          </Text>
        </Stack>
      </div>
    </Card>
  );
}
