import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSaveNotes } from './useSaveNotes';

import { useIsReadOnly, useNote } from '@/data';
import {
  Field,
  IconButton,
  Inline,
  Markdown,
  Stack,
  TextArea,
} from '@/design-system';

type NoteFieldProps = {
  noteId: string;
  label: string;
};

/** A note in place: it reads as Markdown, and saves when you leave it. A budget to look at shows only the notes there are. */
export function NoteField({ noteId, label }: NoteFieldProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { data: saved } = useNote(noteId);
  const save = useSaveNotes();
  const [draft, setDraft] = useState<string | null>(null);
  const note = saved?.note ?? '';

  const commit = async () => {
    const text = (draft ?? note).trim();
    if (text !== note) await save.run([{ noteId, note: text }]);
    setDraft(null);
  };

  if (isReadOnly) {
    return note ? (
      <Field label={label}>
        <Markdown>{note}</Markdown>
      </Field>
    ) : null;
  }
  if (note && draft === null) {
    return (
      <Field label={label}>
        <Inline justify="between" align="start">
          <Stack>
            <Markdown>{note}</Markdown>
          </Stack>
          <IconButton
            icon="pencil"
            label={t('Edit note')}
            size="row"
            look="quiet"
            onPress={() => setDraft(note)}
          />
        </Inline>
      </Field>
    );
  }
  return (
    <TextArea
      label={label}
      placeholder={t('Add a note')}
      rows={2}
      value={draft ?? note}
      onChange={setDraft}
      onCommit={() => void commit()}
      error={save.error ? t('The note was not saved. Try again.') : undefined}
      autoFocus={draft !== null && note !== ''}
    />
  );
}
