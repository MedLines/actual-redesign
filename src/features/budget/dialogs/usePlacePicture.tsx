import type { ReactNode } from 'react';

import type { PlaceWithAmount } from './PlaceDialog';

import { TO_BUDGET } from '@/data';
import { CategoryIcon } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';

/** The picture of a category, or the wallet of the money without a job. */
export function usePlacePicture(): (place: PlaceWithAmount) => ReactNode {
  const pictureOf = useCategoryPicture();
  return ({ id, name, amount }) => {
    if (id === TO_BUDGET) {
      return <CategoryIcon hue="gray" icon="wallet" look="solid" size={22} />;
    }
    const { hue, icon } = pictureOf(id);
    return (
      <CategoryIcon
        hue={amount < 0 ? 'red' : hue}
        icon={icon}
        name={name}
        size={22}
      />
    );
  };
}
