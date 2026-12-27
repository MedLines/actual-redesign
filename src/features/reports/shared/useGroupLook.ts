import { useMemo } from 'react';

import { useCategoryGroups } from '@/data';
import type { Hue, IconName } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';

type GroupLook = { hue: Hue; icon?: IconName };

/** The look of a category group, the same as that of its first category. */
export function useGroupLook(): (groupId: string | null) => GroupLook {
  const { data: groups } = useCategoryGroups();
  const pictureOf = useCategoryPicture();
  return useMemo(() => {
    const looks = new Map<string, GroupLook>(
      (groups ?? []).map(({ id, categories }) => [
        id,
        pictureOf(categories[0]?.id ?? null),
      ]),
    );
    return groupId => looks.get(groupId ?? '') ?? { hue: 'gray' };
  }, [groups, pictureOf]);
}
