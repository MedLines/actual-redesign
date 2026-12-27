import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { NoteFieldValue } from './useNoteFields';
import { useNoteSubject } from './useNoteSubject';
import { useSaveNotes } from './useSaveNotes';

import { Button, Dialog, TextArea } from '@/design-system';

type NoteFormProps = {
  noteId: string;
  savedFields: readonly NoteFieldValue[];
  isOpen: boolean;
  onClose: () => void;
};

export function NoteForm({
  noteId,
  savedFields,
  isOpen,
  onClose,
}: NoteFormProps) {
  const { t } = useTranslation();
  const subject = useNoteSubject(noteId);
  const save = useSaveNotes();
  const [fields, setFields] = useState(savedFields);

  const change = (changedId: string, note: string) =>
    setFields(
      fields.map(field =>
        field.noteId === changedId ? { ...field, note } : field,
      ),
    );
  const submit = async () => {
    const changed = fields
      .map(field => ({ ...field, note: field.note.trim() }))
      .filter(({ note }, index) => note !== savedFields[index]?.note);
    await save.run(changed);
    onClose();
  };

  return (
    <Dialog
      title={t('Note for {{name}}', { name: subject })}
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => {
        // What went wrong stands at the field.
        submit().catch(() => undefined);
      }}
      actions={
        <>
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={save.isPending}
          >
            {save.isPending ? t('Saving…') : t('Save')}
          </Button>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
        </>
      }
    >
      {fields.map(({ noteId: id, label, note }, index) => (
        <TextArea
          key={id}
          label={label ?? t('Note')}
          isLabelHidden={label === null}
          rows={fields.length > 1 ? 2 : 6}
          value={note}
          onChange={text => change(id, text)}
          error={
            save.error ? t('The note was not saved. Try again.') : undefined
          }
          autoFocus={index === 0}
        />
      ))}
    </Dialog>
  );
}
