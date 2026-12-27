import { useTranslation } from 'react-i18next';

import type { TagWithTotals } from './useTagTotals';

import { useTagActions } from '@/data';
import { Button, Dialog, Text } from '@/design-system';
import { keepFocus, useUndoToast } from '@/features/shared';

type DeleteTagDialogProps = {
  tag: TagWithTotals | undefined;
  isOpen: boolean;
  onClose: () => void;
};

export function DeleteTagDialog({
  tag,
  isOpen,
  onClose,
}: DeleteTagDialogProps) {
  const { t } = useTranslation();
  const { deleteTag } = useTagActions();
  const showUndoToast = useUndoToast();
  if (!tag) return null;

  const remove = async () => {
    onClose();
    await keepFocus(() => deleteTag(tag.id));
    showUndoToast(t('#{{name}} is deleted', { name: tag.tag }));
  };

  return (
    <Dialog
      kind="alert"
      title={t('Delete #{{name}}?', { name: tag.tag })}
      isOpen={isOpen}
      onOpenChange={onClose}
      actions={
        <>
          <Button variant="main" size="large" onPress={() => void remove()}>
            {t('Delete')}
          </Button>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
        </>
      }
    >
      <Text as="p" tone="mid">
        {tag.count === 0
          ? t('It is not used anywhere.')
          : t(
              'Its color and description go. {{count}} notes keep their text.',
              {
                count: tag.count,
                defaultValue_one:
                  'Its color and description go. {{count}} note keeps its text.',
              },
            )}
      </Text>
    </Dialog>
  );
}
