import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useUpcomingStatus } from '../shared/useUpcomingStatus';

import { CategoryCell } from './CategoryCell';
import { PayeeCell } from './PayeeCell';
import type { RowNames } from './transactionCells';
import { UpcomingMenuItems } from './UpcomingMenuItems';
import type { UpcomingRow } from './useUpcomingRows';

import { useIsReadOnly } from '@/data';
import {
  Amount,
  Icon,
  IconButton,
  Inline,
  Menu,
  TableRow,
  Text,
  theme,
} from '@/design-system';

// The dots end where the marks of the transactions end.
const menuClass = css({
  display: 'flex',
  justifyContent: 'flex-end',
  flex: 1,
  marginRight: `-${theme.space[8]}`,
});

type UpcomingTableRowProps = {
  row: UpcomingRow;
  names: RowNames;
};

/** A payment that a schedule will make, above the transactions. */
export function UpcomingTableRow({ row, names }: UpcomingTableRowProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const statusOf = useUpcomingStatus();
  const { account, payee, amount, balance, category, date } = row;
  const status = statusOf(row);
  const payeeName = names.payeeName({ payee, imported_payee: null });
  const amountIn = (isShown: boolean) =>
    isShown && (
      <Amount
        value={amount}
        sign="never"
        hasSymbol={false}
        tone={amount > 0 ? 'income' : 'plain'}
      />
    );
  return (
    <TableRow
      kind="upcoming"
      cells={{
        check: (
          <Text tone="dim">
            <Icon name="repeat" size={16} />
          </Text>
        ),
        date: <Text tone="soft">{names.dayCellText(date)}</Text>,
        account: <Text tone="soft">{names.accountOf(account)?.name}</Text>,
        payee: (
          <PayeeCell
            account={
              <Text size="small" tone="soft">
                {names.accountOf(account)?.name}
              </Text>
            }
            notes={
              <Text size="small" tone={status.tone} weight="medium">
                {status.text}
              </Text>
            }
          >
            <Inline gap={8}>
              {names.payeeOf(payee)?.transfer_acct && (
                <Icon name="swap" size={16} />
              )}
              <Text>{payeeName}</Text>
            </Inline>
          </PayeeCell>
        ),
        notes: (
          <Text tone={status.tone} weight="medium">
            {status.text}
          </Text>
        ),
        group: <Text tone="soft">{names.groupName(category)}</Text>,
        category: (
          <CategoryCell
            kind={names.categoryKind({
              account: account ?? '',
              payee,
              is_parent: false,
            })}
            category={names.categoryOf(category)}
            picture={names.pictureOf(category)}
            missingText={names.missingCategory}
          />
        ),
        payment: amountIn(amount <= 0),
        deposit: amountIn(amount > 0),
        balance: balance !== undefined && (
          <Amount
            value={balance}
            hasSymbol={false}
            tone="negative"
            weight="regular"
          />
        ),
        cleared: !isReadOnly && (
          <span className={menuClass}>
            <Menu
              label={payeeName}
              trigger={
                <IconButton
                  icon="more"
                  label={t('Options for {{name}}', { name: payeeName })}
                  size="row"
                  look="quiet"
                />
              }
            >
              <UpcomingMenuItems row={row} payeeName={payeeName} />
            </Menu>
          </span>
        ),
      }}
    />
  );
}
