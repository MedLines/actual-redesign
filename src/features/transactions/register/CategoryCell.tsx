import { useTranslation } from 'react-i18next';

import { CategoryPlace } from '../form/CategoryPlace';
import type { CategoryKind } from '../shared/useTransactionNames';

import type { Category } from '@/data';
import { CategoryIcon, Text } from '@/design-system';
import { type CategoryPicture } from '@/features/shared';

type CategoryCellProps = {
  kind: CategoryKind;
  category: Category | undefined;
  picture: CategoryPicture;
};

/** The category with its picture, or why there is none. */
export function CategoryCell({ kind, category, picture }: CategoryCellProps) {
  const { t } = useTranslation();
  if (kind !== 'category') return <CategoryPlace kind={kind} />;
  return (
    <>
      <CategoryIcon {...picture} name={category?.name} size={24} />
      <Text tone="mid">{category?.name ?? t('Categorize')}</Text>
    </>
  );
}
