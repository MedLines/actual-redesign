import { useTranslation } from 'react-i18next';

import { isTransfer, transactionsBehind } from '../shared/transactionsBehind';

import type { SpentGroup } from './overviewOf';

import type { FilterConditions } from '@/data';
import {
  Amount,
  Card,
  CategoryBar,
  CategoryIcon,
  TableGroupHeader,
  TableRow,
  Text,
  TextLink,
  useIsPhone,
} from '@/design-system';
import { useCategoryPicture } from '@/features/shared';

type SpendingGroupProps = {
  group: SpentGroup;
  /** How much of all spending it is, `32%`. */
  share: string;
  /** The largest category of all, which has the longest bar. */
  highest: number;
  monthCount: number;
  start: string;
  end: string;
  filters: FilterConditions;
};

/** A group of categories with what went to each of them. */
export function SpendingGroup({
  group,
  share,
  highest,
  monthCount,
  start,
  end,
  filters,
}: SpendingGroupProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const pictureOf = useCategoryPicture();
  const none = t('No category');
  const aMonth = (amount: number) => Math.round(amount / monthCount);
  return (
    <Card inset="list">
      <TableGroupHeader
        title={group.name ?? none}
        cells={{
          bar: !isPhone && (
            <Text size="small" tone="soft">
              {share}
            </Text>
          ),
          month: (
            <Text size="small" tone="soft">
              <Amount value={aMonth(group.spent)} fraction="hide" />
            </Text>
          ),
          total: <Amount value={group.spent} size="title" fraction="hide" />,
        }}
      />
      {group.categories.map(({ id, name, spent }) => {
        const { hue, icon } = pictureOf(id);
        const label = name ?? none;
        const href = transactionsBehind({
          filters,
          conditions: [
            { field: 'category', op: 'is', value: id },
            ...(id === null ? [isTransfer(false)] : []),
          ],
          start,
          end,
        });
        const shownName = (
          <Text tone="mid" wrap="truncate">
            {label}
          </Text>
        );
        return (
          <TableRow
            key={id}
            cells={{
              picture: <CategoryIcon hue={hue} icon={icon} name={label} />,
              name: href ? (
                <TextLink look="plain" href={href}>
                  {shownName}
                </TextLink>
              ) : (
                shownName
              ),
              bar: (
                <CategoryBar
                  hue={hue}
                  share={Math.max(0, spent / highest)}
                  rest="none"
                />
              ),
              month: (
                <Text tone="soft" size="small">
                  <Amount value={aMonth(spent)} fraction="hide" />
                </Text>
              ),
              total: <Amount value={spent} fraction="hide" weight="medium" />,
            }}
          />
        );
      })}
    </Card>
  );
}
