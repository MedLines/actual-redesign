import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useIsReadOnly } from '@/data';
import {
  Card,
  Heading,
  IconButton,
  Inline,
  Stack,
  Text,
  TextLink,
  theme,
} from '@/design-system';
import { PayeePicture, type PayeeWithTotals } from '@/features/payees';
import { useDialog } from '@/navigation';

const SHOWN_AT_FIRST = 9;

// Keeps its width, and a long name is cut.
const endClass = css({
  display: 'flex',
  flex: 'none',
  alignItems: 'center',
  gap: theme.space[4],
});

type PayeesWithoutRuleProps = {
  payees: readonly PayeeWithTotals[];
};

/** Payees that come back and still have to be sorted by hand. */
export function PayeesWithoutRule({ payees }: PayeesWithoutRuleProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { open: openRule } = useDialog('rule');
  const [showsAll, setShowsAll] = useState(false);
  const shown = showsAll ? payees : payees.slice(0, SHOWN_AT_FIRST);
  return (
    <Card isStretched>
      <Stack gap={4}>
        <Inline justify="between">
          <Heading level={2} look="label">
            {t('{{count}} payees without a rule', {
              count: payees.length,
              defaultValue_one: '{{count}} payee without a rule',
            })}
          </Heading>
          {payees.length > SHOWN_AT_FIRST && (
            <TextLink size="small" onPress={() => setShowsAll(!showsAll)}>
              {showsAll ? t('Show fewer') : t('Show all')}
            </TextLink>
          )}
        </Inline>
        {shown.map(payee => (
          <Inline key={payee.id} justify="between">
            <Inline>
              <PayeePicture payee={payee} />
              <Text tone="mid" wrap="truncate">
                {payee.name}
              </Text>
            </Inline>
            <div className={endClass}>
              <Text tone="mid">{payee.count}</Text>
              {!isReadOnly && (
                <IconButton
                  icon="plus"
                  label={t('Add a rule for {{name}}', { name: payee.name })}
                  size="row"
                  look="quiet"
                  onPress={() => openRule(`payee:${payee.id}`)}
                />
              )}
            </div>
          </Inline>
        ))}
      </Stack>
    </Card>
  );
}
