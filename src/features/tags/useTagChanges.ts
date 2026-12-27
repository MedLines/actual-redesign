import { useTranslation } from 'react-i18next';

import { tagNameFrom } from './tagName';

import { type Tag, useTagActions, useTags } from '@/data';
import type { Hue } from '@/design-system';
import { colorOfHue, useUndoToast } from '@/features/shared';

/** Everything you can change about a tag. Each change says so and can be undone. */
export function useTagChanges(tag: Tag, onMerged: (targetId: string) => void) {
  const { t } = useTranslation();
  const { data: tags = [] } = useTags();
  const { updateTag, mergeTags } = useTagActions();
  const showUndoToast = useUndoToast();
  const { id, tag: name } = tag;

  return {
    rename: async (text: string) => {
      const newName = tagNameFrom(text);
      if (newName === '' || newName === name) return;
      const existing = tags.find(other => other.tag === newName);
      if (existing) {
        await mergeTags(existing.id, [id]);
        onMerged(existing.id);
        showUndoToast(
          t('#{{name}} is now part of #{{newName}}', { name, newName }),
        );
        return;
      }
      await updateTag(id, { tag: newName });
      showUndoToast(t('Renamed to #{{newName}}', { newName }));
    },
    setHue: async (hue: Hue) => {
      await updateTag(id, { color: colorOfHue(hue) });
      showUndoToast(t('#{{name}} has a new color', { name }));
    },
    describe: async (text: string) => {
      const description = text.trim() || null;
      if (description === tag.description) return;
      await updateTag(id, { description });
      showUndoToast(t('The description of #{{name}} is saved', { name }));
    },
    setHidden: async (hidden: boolean) => {
      await updateTag(id, { hidden });
      showUndoToast(
        hidden
          ? t('#{{name}} is hidden', { name })
          : t('#{{name}} is shown again', { name }),
      );
    },
  };
}
