import { useTranslation } from 'react-i18next';

import { AmountSummary, Card, CategoryBar, Stack } from '@/design-system';

type SortedShareCardProps = {
  sortedCount: number;
  totalCount: number;
};

export function SortedShareCard({
  sortedCount,
  totalCount,
}: SortedShareCardProps) {
  const { t } = useTranslation();
  const share = totalCount === 0 ? 0 : sortedCount / totalCount;
  return (
    <Card>
      <Stack gap={12}>
        <AmountSummary
          title={t('Sorted by your rules')}
          value={String(Math.round(share * 100))}
          unit="%"
          detail={t('{{sorted}} of {{count}} transactions this year', {
            sorted: sortedCount,
            count: totalCount,
            defaultValue_one: '{{sorted}} of {{count}} transaction this year',
          })}
        />
        <CategoryBar hue="leaf" share={share} size="large" />
      </Stack>
    </Card>
  );
}
