import type { PayeeWithTotals } from './usePayeeTotals';

import { CategoryIcon } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';

type PayeePictureProps = {
  payee: Pick<PayeeWithTotals, 'name' | 'usualCategory'>;
  size?: 26 | 30;
};

/** A payee looks like the category you mostly give it. */
export function PayeePicture({ payee, size }: PayeePictureProps) {
  const pictureOf = useCategoryPicture();
  return (
    <CategoryIcon
      {...pictureOf(payee.usualCategory)}
      name={payee.name}
      size={size}
    />
  );
}
