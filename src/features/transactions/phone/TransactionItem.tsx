import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import type { RowNames } from '../register/transactionCells';

import { splitTextByTags, type Transaction, useMoney } from '@/data';
import {
  CategoryIcon,
  ClearedMark,
  type IconName,
  Inline,
  ListItem,
  Tag,
} from '@/design-system';

type TransactionItemProps = {
  transaction: Transaction;
  names: RowNames;
  /** The account after it. */
  balance?: number;
  isAccountShown: boolean;
  isSelected: boolean;
  /** Without these it is only there to read. */
  onPress?: (transaction: Transaction) => void;
  onHold?: (transaction: Transaction) => void;
  onToggleCleared?: (transaction: Transaction) => void;
};

const otherIcons = {
  split: 'split',
  transfer: 'swap',
  offBudget: 'bank-columns',
} as const satisfies Record<string, IconName>;

/** A transaction on one line of the list. Hold it to pick it. */
export const TransactionItem = memo(function TransactionItem({
  transaction,
  names,
  balance,
  isAccountShown,
  isSelected,
  onPress,
  onHold,
  onToggleCleared,
}: TransactionItemProps) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const { account, category, cleared, reconciled, subtransactions } =
    transaction;
  const kind = names.categoryKind(transaction);
  const tags = splitTextByTags(transaction.notes ?? '')
    .filter(({ type }) => type === 'tag')
    .map(({ text }) => text.replace(/^#/, ''));
  const words = {
    category: names.categoryOf(category)?.name ?? names.missingCategory,
    split: [
      ...new Set(
        subtransactions.map(
          part => names.categoryOf(part.category)?.name ?? t('No category'),
        ),
      ),
    ].join(', '),
    transfer: t('Transfer'),
    offBudget: t('Off budget'),
  };
  const detail = [
    words[kind],
    isAccountShown && names.accountOf(account)?.name,
  ].filter(Boolean);

  return (
    <ListItem
      picture={
        kind === 'category' ? (
          <CategoryIcon {...names.pictureOf(category)} size={38} />
        ) : (
          <CategoryIcon hue="gray" icon={otherIcons[kind]} size={38} />
        )
      }
      name={names.payeeName(transaction)}
      detail={detail.join(', ')}
      tags={
        tags.length > 0 && (
          <Inline gap={4}>
            {[...new Set(tags)].map(tag => (
              <Tag key={tag} name={tag} hue={names.hueOfTag(tag)} />
            ))}
          </Inline>
        )
      }
      amount={transaction.amount}
      amountTone="income"
      state={
        balance !== undefined && (
          <span aria-label={t('Balance after it')}>{format(balance)}</span>
        )
      }
      end={
        <ClearedMark
          state={reconciled ? 'locked' : cleared ? 'cleared' : 'uncleared'}
          onPress={onToggleCleared && (() => onToggleCleared(transaction))}
        />
      }
      isSelected={isSelected}
      onPress={onPress && (() => onPress(transaction))}
      onHold={onHold && (() => onHold(transaction))}
    />
  );
});
