import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { BudgetSourceError, usePending } from '@/data';
import { Button, Dialog, PasswordField } from '@/design-system';
import { useSampleValue } from '@/features/shared';

type PasswordDialogProps = {
  title: string;
  children: ReactNode;
  submitLabel: string;
  /** What the button says while it works. */
  pendingLabel: string;
  isOpen: boolean;
  onSubmit: (password: string) => Promise<void>;
  onClose: () => void;
};

/** Asks for a password for an encrypted budget. */
export function PasswordDialog({
  title,
  children,
  submitLabel,
  pendingLabel,
  isOpen,
  onSubmit,
  onClose,
}: PasswordDialogProps) {
  const { t } = useTranslation();
  const sample = useSampleValue('password');
  const [password, setPassword] = useState(sample ?? '');
  const send = usePending(onSubmit);

  const submit = async () => {
    if (!password) return;
    await send.run(password);
    onClose();
  };
  const error = () => {
    if (!send.error) return undefined;
    const isWrong =
      send.error instanceof BudgetSourceError &&
      send.error.code === 'wrong-password';
    return isWrong
      ? t('This is not the password. Check it and try again.')
      : t('The server did not answer. Try again.');
  };

  return (
    <Dialog
      title={title}
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => {
        // What went wrong stands at the field.
        submit().catch(() => undefined);
      }}
      actions={
        <>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={!password || send.isPending}
          >
            {send.isPending ? pendingLabel : submitLabel}
          </Button>
        </>
      }
    >
      {children}
      <PasswordField
        label={t('Password')}
        value={password}
        isDisabled={sample !== null}
        onChange={value => {
          send.reset();
          setPassword(value);
        }}
        error={error()}
        autoFocus
      />
    </Dialog>
  );
}
