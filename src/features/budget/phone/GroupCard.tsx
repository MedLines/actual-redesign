import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { budgetDialogs } from '../shared/budgetDialogs';
import { useFolding } from '../shared/useFolding';

import type { CategoryGroupMonth } from '@/data';
import { Card, CardHeader, ItemList, Text } from '@/design-system';
import { useDialog } from '@/navigation';

type GroupCardProps = {
  group: CategoryGroupMonth;
  amount: number;
  /** What the amount is, `Balance`. */
  amountLabel: string;
  /** With a part of its categories, which then always show. */
  isInView?: boolean;
  /** A `ListItem` for each category. */
  children: ReactNode;
};

/** The card of a group. Its name opens what can be done with it. */
export function GroupCard({
  group,
  amount,
  amountLabel,
  isInView = false,
  children,
}: GroupCardProps) {
  const { t } = useTranslation();
  const { isOpen, toggle } = useFolding();
  const { open } = useDialog(budgetDialogs.group);
  const isUnfolded = isInView || isOpen(group.id);
  return (
    <Card inset="list">
      <CardHeader
        title={group.name}
        amount={amount}
        amountLabel={amountLabel}
        isOpen={isUnfolded}
        onToggle={isInView ? undefined : () => toggle(group.id)}
        onTitlePress={() => open(group.id)}
      />
      {isUnfolded &&
        (group.categories.length > 0 ? (
          <ItemList label={group.name}>{children}</ItemList>
        ) : (
          <Text as="p" size="small" tone="mid">
            {t('No categories yet.')}
          </Text>
        ))}
    </Card>
  );
}
