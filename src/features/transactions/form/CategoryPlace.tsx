import { useTranslation } from 'react-i18next';

import type { CategoryKind } from '../shared/useTransactionNames';

import { CategoryIcon, type IconName, Inline, Text } from '@/design-system';

const icons: Record<Exclude<CategoryKind, 'category'>, IconName> = {
  split: 'split',
  transfer: 'swap',
  offBudget: 'bank-columns',
};

/** What stands in the place of a category when the transaction cannot have one. */
export function CategoryPlace({
  kind,
}: {
  kind: Exclude<CategoryKind, 'category'>;
}) {
  const { t } = useTranslation();
  const words = {
    split: t('Split'),
    transfer: t('Transfer'),
    offBudget: t('Off budget'),
  };
  return (
    <Inline gap={8}>
      <CategoryIcon hue="gray" icon={icons[kind]} size={24} />
      <Text tone="mid">{words[kind]}</Text>
    </Inline>
  );
}
