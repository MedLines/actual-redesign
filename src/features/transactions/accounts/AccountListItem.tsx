import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import type { Account } from '@/data';
import {
  Icon,
  Inline,
  ListItem,
  SparkColumns,
  Text,
  theme,
  VisuallyHidden,
} from '@/design-system';
import { paths } from '@/navigation';

type AccountListItemProps = {
  account: Account;
  balance: number;
  /** Its balance over the past weeks. */
  recent?: readonly number[];
  isNested?: boolean;
};

const nestedClass = css({ display: 'block', paddingLeft: theme.space[16] });
const fine = ['ok', 'pending', 'sync-requested'];

/** An account with its balance. It opens its transactions. */
export function AccountListItem({
  account,
  balance,
  recent,
  isNested = false,
}: AccountListItemProps) {
  const { t } = useTranslation();
  const { id, name, closed, account_sync_source: bank } = account;
  const status = account.bank_sync_status;
  const hasProblem = status !== null && !fine.includes(status);
  return (
    <ListItem
      name={
        <span className={isNested ? nestedClass : undefined}>
          <Inline gap={8}>
            <Text wrap="truncate" weight="medium">
              {name}
            </Text>
            {bank && !closed && (
              <Text tone={hasProblem ? 'negative' : 'soft'}>
                <Icon name={hasProblem ? 'alert' : 'bank-columns'} size={14} />
                <VisuallyHidden>
                  {hasProblem
                    ? t('The bank needs attention')
                    : t('Linked to a bank')}
                </VisuallyHidden>
              </Text>
            )}
          </Inline>
        </span>
      }
      chart={
        recent && (
          <SparkColumns
            label={t('Balance over the past month')}
            values={recent}
            belowHue="amber"
          />
        )
      }
      amount={balance}
      amountTone="negative"
      isDimmed={closed}
      href={paths.account(id)}
    />
  );
}
