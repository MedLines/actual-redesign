import { CategoryIcon } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';

type SchedulePictureProps = {
  payment: {
    category: string | null;
    amount: number;
    transferAccount: string | null;
  };
  size?: 22 | 26 | 30;
  /** Not paid yet, where paid ones stand beside it. */
  isExpected?: boolean;
};

export function SchedulePicture({
  payment: { category, amount, transferAccount },
  size,
  isExpected = false,
}: SchedulePictureProps) {
  const pictureOf = useCategoryPicture();
  const picture = () => {
    if (transferAccount) return { hue: 'gray', icon: 'swap' } as const;
    if (!category && amount > 0) {
      return { hue: 'gray', icon: 'arrow-down-left' } as const;
    }
    return pictureOf(category);
  };
  return (
    <CategoryIcon
      {...picture()}
      size={size}
      look={isExpected ? 'outline' : 'wash'}
    />
  );
}
