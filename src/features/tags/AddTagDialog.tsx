import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { tagNameFrom } from './tagName';

import { usePending, useTagActions, useTags } from '@/data';
import {
  Button,
  Dialog,
  Field,
  type Hue,
  HuePicker,
  TextField,
} from '@/design-system';
import { colorOfHue, useUndoToast } from '@/features/shared';

type AddTagDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function AddTagDialog({ isOpen, onClose }: AddTagDialogProps) {
  const { t } = useTranslation();
  const { data: tags = [] } = useTags();
  const { createTag } = useTagActions();
  const create = usePending(createTag);
  const showUndoToast = useUndoToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [hue, setHue] = useState<Hue>('leaf');
  const [error, setError] = useState<string>();

  const add = async () => {
    const tag = tagNameFrom(name);
    if (tag === '') {
      setError(t('Type a name, like #holiday.'));
      return;
    }
    if (tags.some(other => other.tag === tag)) {
      setError(t('This tag already exists.'));
      return;
    }
    await create.run({
      tag,
      description: description.trim() || null,
      color: colorOfHue(hue),
    });
    onClose();
    showUndoToast(t('#{{name}} is added', { name: tag }));
  };

  return (
    <Dialog
      title={t('Add tag')}
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void add()}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isDisabled={create.isPending}
        >
          {t('Add tag')}
        </Button>
      }
    >
      <TextField
        label={t('Tag')}
        placeholder={t('#holiday')}
        autoFocus
        value={name}
        error={error}
        onChange={text => {
          setName(text);
          setError(undefined);
        }}
      />
      <TextField
        label={t('What is it for?')}
        value={description}
        onChange={setDescription}
      />
      <Field label={t('Color')}>
        <HuePicker label={t('Color')} value={hue} onChange={setHue} />
      </Field>
    </Dialog>
  );
}
