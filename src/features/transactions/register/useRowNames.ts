import { useMemo } from 'react';

import { useTransactionNames } from '../shared/useTransactionNames';

import type { RowNames } from './transactionCells';

import { useCategoryGroups } from '@/data';
import {
  useCategoryPicture,
  useDayCellText,
  useDayText,
} from '@/features/shared';

/** Everything the rows of a list need to know, in one value that rarely changes. */
export function useRowNames(): RowNames {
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
    };
  }, [names, pictureOf, dayText, dayCellText, groups]);
}
