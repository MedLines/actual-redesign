import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useTransactionNames } from '../shared/useTransactionNames';

import type { RowNames } from './transactionCells';

import { useCategoryGroups, useIsReadOnly } from '@/data';
import {
  useCategoryPicture,
  useDayCellText,
  useDayText,
} from '@/features/shared';

/** Everything the rows of a list need to know, in one value that rarely changes. */
export function useRowNames(): RowNames {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const names = useTransactionNames();
  const pictureOf = useCategoryPicture();
  const dayText = useDayText();
  const dayCellText = useDayCellText();
  const { data: groups } = useCategoryGroups();
  return useMemo(() => {
    const groupNames = new Map(
      groups?.flatMap(({ name, categories }) =>
        categories.map(({ id }) => [id, name] as const),
      ),
    );
    return {
      ...names,
      pictureOf,
      dayText,
      dayCellText,
      groupName: categoryId => groupNames.get(categoryId ?? '') ?? '',
      missingCategory: isReadOnly ? t('No category') : t('Categorize'),
    };
  }, [t, isReadOnly, names, pictureOf, dayText, dayCellText, groups]);
}
