import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useOpener } from './useOpener';

import { BudgetSourceError } from '@/data';
import { Button, Dialog, TextField } from '@/design-system';
import { useUndoToast } from '@/features/shared';

type NameDialogProps = {
  title: string;
  submitLabel: string;
  startName?: string;
  isOpen: boolean;
  onClose: () => void;
  save: (name: string) => Promise<unknown>;
  doneText: (name: string) => string;
};

/** Asks for a name and says when it is already taken. */
export function NameDialog({
  title,
  submitLabel,
  startName = '',
  isOpen,
  onClose,
  save,
  doneText,
}: NameDialogProps) {
  const { t } = useTranslation();
  const opener = useOpener();
  const sayDone = useUndoToast();
  const [name, setName] = useState(startName);
  const [error, setError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  const submit = async () => {
    const trimmed = name.trim();
    if (trimmed === '') {
      setError(t('Type a name.'));
      return;
    }
    if (trimmed === startName) {
      onClose();
      return;
    }
    setIsSaving(true);
    try {
      await save(trimmed);
      sayDone(doneText(trimmed));
      onClose();
    } catch (reason) {
      setError(
        reason instanceof BudgetSourceError && reason.code === 'duplicate-name'
          ? t('That name is already used here.')
          : t('That was not saved. Try again.'),
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      title={title}
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void submit()}
      anchorRef={opener}
      actions={
        <>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={isSaving}
          >
            {isSaving ? t('Saving…') : submitLabel}
          </Button>
        </>
      }
    >
      <TextField
        label={t('Name')}
        value={name}
        onChange={value => {
          setName(value);
          setError(undefined);
        }}
        error={error}
        autoFocus
      />
    </Dialog>
  );
}
