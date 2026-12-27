import { useTranslation } from 'react-i18next';

import { useHiddenAmounts } from './useHiddenAmounts';

import { IconButton } from '@/design-system';
import { useDialog } from '@/navigation';

export function SidebarTools() {
  const { t } = useTranslation();
  const { areHidden, toggle } = useHiddenAmounts();
  const search = useDialog('search');
  return (
    <>
      <IconButton
        icon="search"
        label={t('Search everything')}
        size="row"
        look="quiet"
        onPress={() => search.open()}
      />
      <IconButton
        icon={areHidden ? 'eye-off' : 'eye'}
        label={areHidden ? t('Show amounts') : t('Hide amounts')}
        size="row"
        look="quiet"
        onPress={() => void toggle()}
      />
    </>
  );
}
