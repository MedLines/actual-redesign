import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useGroupLook } from '../shared/useGroupLook';

import { type CustomReportRow, useTags } from '@/data';
import type { Hue } from '@/design-system';
import { tagHue, useCategoryPicture } from '@/features/shared';

/** For what has no colour of its own, such as a payee. */
const hues: readonly Hue[] = ['sky', 'leaf', 'amber', 'plum', 'sea', 'pink'];

/** The name and the colour of a row of a custom report. */
export function useRowLook() {
  const { t } = useTranslation();
  const { data: tags } = useTags();
  const pictureOf = useCategoryPicture();
  const lookOfGroup = useGroupLook();
  return useMemo(() => {
    const names: Partial<Record<CustomReportRow['kind'], string>> = {
      payee: t('No payee'),
      untagged: t('No tag'),
      uncategorized: t('No category'),
      transfers: t('Transfers'),
      'off-budget': t('Off budget'),
      'other-money': t('Other money'),
    };
    const tagHues = new Map(tags?.map(tag => [tag.tag, tagHue(tag)]));
    return {
      nameOf: ({ kind, name }: CustomReportRow) => name ?? names[kind] ?? '',
      hueOf: (row: CustomReportRow, index: number): Hue => {
        switch (row.kind) {
          case 'category':
            return pictureOf(row.id).hue;
          case 'category-group':
            return lookOfGroup(row.id).hue;
          case 'tags':
            return tagHues.get(row.tags?.[0] ?? '') ?? 'gray';
          case 'payee':
          case 'account':
            return hues[index % hues.length] ?? 'gray';
          default:
            return 'gray';
        }
      },
    };
  }, [t, tags, pictureOf, lookOfGroup]);
}
