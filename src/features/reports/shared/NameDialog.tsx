import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePending } from '@/data';
import { Button, Dialog, TextField } from '@/design-system';

type NameDialogProps = {
  title: string;
  /** What the button says, `Add` or `Save`. */
  saveLabel: string;
  name?: string;
  /** Names that are already used, compared without upper and lower case. */
  taken?: readonly string[];
  takenText?: string;
  isOpen: boolean;
  onClose: () => void;
  /** Has to close the dialog, or go to another page. */
  onSave: (name: string) => Promise<void>;
};

/** Asks for the name of something. */
export function NameDialog({
  title,
  saveLabel,
  name: start = '',
  taken = [],
  takenText,
  isOpen,
  onClose,
  onSave,
}: NameDialogProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(start);
  const [error, setError] = useState<string>();

  const save = usePending(onSave);

  const submit = () => {
    const next = name.trim();
    if (next === '') {
      setError(t('Type a name.'));
      return;
    }
    const isTaken = taken.some(
      other => other.toLowerCase() === next.toLowerCase(),
    );
    if (isTaken) {
      setError(takenText);
      return;
    }
    void save.run(next);
  };

  return (
    <Dialog
      title={title}
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={submit}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isDisabled={save.isPending}
        >
          {save.isPending ? t('Saving…') : saveLabel}
        </Button>
      }
    >
      <TextField
        label={t('Name')}
        value={name}
        autoFocus
        error={error}
        onChange={next => {
          setName(next);
          setError(undefined);
        }}
      />
    </Dialog>
  );
}
