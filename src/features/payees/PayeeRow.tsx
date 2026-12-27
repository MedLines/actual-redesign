import { useTranslation } from 'react-i18next';

import type { PayeeInGroup } from './payeeGroups';
import { PayeePicture } from './PayeePicture';

import { useIsReadOnly } from '@/data';
import {
  CategoryBar,
  FavouriteButton,
  PlainButton,
  TableRow,
  Text,
} from '@/design-system';
import { PaidAmount, useCategoryPicture } from '@/features/shared';

type PayeeRowProps = {
  payee: PayeeInGroup;
  isCurrent: boolean;
  isSelected: boolean;
  onSelect: (isSelected: boolean, isRange: boolean) => void;
  onOpen: () => void;
  onFavoriteChange: (isFavorite: boolean) => void;
};

export function PayeeRow({
  payee,
  isCurrent,
  isSelected,
  onSelect,
  onOpen,
  onFavoriteChange,
}: PayeeRowProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const pictureOf = useCategoryPicture();
  const { name, count, total, share } = payee;
  const isUsed = count > 0;
  return (
    <TableRow
      isCurrent={isCurrent}
      selection={
        isReadOnly
          ? undefined
          : {
              isSelected,
              label: t('Select {{name}}', { name }),
              onChange: onSelect,
            }
      }
      cells={{
        picture: <PayeePicture payee={payee} />,
        name: (
          <PlainButton onPress={onOpen}>
            <Text>{name}</Text>
          </PlainButton>
        ),
        favorite: !isReadOnly && (
          <FavouriteButton
            name={name}
            isSelected={payee.favorite}
            onChange={onFavoriteChange}
          />
        ),
        bar: isUsed && (
          <CategoryBar
            hue={pictureOf(payee.usualCategory).hue}
            share={share}
            rest="none"
          />
        ),
        count: isUsed && (
          <Text size="small" tone="soft">
            {count}
          </Text>
        ),
        total: isUsed && <PaidAmount value={total} />,
      }}
    />
  );
}
