import { useTranslation } from 'react-i18next';

import {
  useIsReadOnly,
  usePreferenceActions,
  usePreferences,
  useTagActions,
} from '@/data';
import { IconButton, Menu, MenuItem, toast } from '@/design-system';
import { useUndoToast } from '@/features/shared';

type TagsMenuProps = {
  hiddenCount: number;
};

export function TagsMenu({ hiddenCount }: TagsMenuProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { data: preferences } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const { discoverTags } = useTagActions();
  const showUndoToast = useUndoToast();
  const showsHidden = preferences?.['show-hidden-tags'] === 'true';

  const findTags = async () => {
    const { length: count } = await discoverTags();
    if (count === 0) {
      toast({ text: t('Every tag in your notes is already here') });
      return;
    }
    showUndoToast(
      t('{{count}} tags added from your notes', {
        count,
        defaultValue_one: '{{count}} tag added from your notes',
      }),
    );
  };

  if (isReadOnly && hiddenCount === 0) return null;
  return (
    <Menu
      label={t('Tag options')}
      trigger={<IconButton icon="more" label={t('Tag options')} look="quiet" />}
    >
      {!isReadOnly && (
        <MenuItem onPress={() => void findTags()}>
          {t('Find tags in notes')}
        </MenuItem>
      )}
      <MenuItem
        isSelected={showsHidden}
        isDisabled={hiddenCount === 0}
        detail={hiddenCount > 0 ? String(hiddenCount) : undefined}
        onPress={() =>
          void setPreference('show-hidden-tags', showsHidden ? 'false' : 'true')
        }
      >
        {t('Show hidden tags')}
      </MenuItem>
    </Menu>
  );
}
