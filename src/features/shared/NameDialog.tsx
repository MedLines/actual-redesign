import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { BudgetSourceError, usePending } from '@/data';
import { Button, Dialog, TextField } from '@/design-system';

type NameDialogProps = {
  title: string;
  /** Empty for something new. */
  savedName?: string;
  /** Filled in for something new. */
  suggestedName?: string;
  submitLabel: string;
  isOpen: boolean;
  /** Rejects when the name cannot be used. */
  onSave: (name: string) => Promise<void>;
  onClose: () => void;
};

/** Asks for one name. */
export function NameDialog({
  title,
  savedName = '',
  suggestedName = savedName,
  submitLabel,
  isOpen,
  onSave,
  onClose,
}: NameDialogProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(suggestedName);
  const { run, isPending, error, reset } = usePending(onSave);
  const newName = name.trim();
  const isTaken =
    error instanceof BudgetSourceError && error.code === 'duplicate-name';

  const submit = async () => {
    if (newName !== savedName) await run(newName);
    onClose();
  };
  return (
    <Dialog
      title={title}
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => {
        if (newName !== '') submit().catch(() => undefined);
      }}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isFullWidth
          isDisabled={newName === '' || isPending}
        >
          {isPending ? t('Saving…') : submitLabel}
        </Button>
      }
    >
      <TextField
        autoFocus
        label={t('Name')}
        value={name}
        error={
          error
            ? isTaken
              ? t('This name is already in use. Choose another one.')
              : t('The name was not saved. Try again.')
            : undefined
        }
        onChange={value => {
          reset();
          setName(value);
        }}
      />
    </Dialog>
  );
}
