import { useTranslation } from 'react-i18next';

import { Text } from '@/design-system';

export function DueText({ status }: { status: 'missed' | 'due' }) {
  const { t } = useTranslation();
  return status === 'missed' ? (
    <Text tone="negative">{t('Missed')}</Text>
  ) : (
    <Text tone="due">{t('Due today')}</Text>
  );
}
