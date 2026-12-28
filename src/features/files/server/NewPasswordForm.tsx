import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ActionRow } from '../ActionRow';

import { usePending } from '@/data';
import { Button, PasswordField, Stack, Text } from '@/design-system';
import { useSampleValue } from '@/features/shared';

type NewPasswordFormProps = {
  explanation: string;
  submitLabel: string;
  onSave: (password: string) => Promise<void>;
};

/** Asks for a new password twice, so a slip does not lock anyone out. */
export function NewPasswordForm({
  explanation,
  submitLabel,
  onSave,
}: NewPasswordFormProps) {
  const { t } = useTranslation();
  const sample = useSampleValue('password');
  const [password, setPassword] = useState(sample ?? '');
  const [repeated, setRepeated] = useState(sample ?? '');
  const [isChecked, setIsChecked] = useState(false);
  const save = usePending(onSave);
  const isSame = password === repeated;
  return (
    <form
      noValidate
      onSubmit={event => {
        event.preventDefault();
        setIsChecked(true);
        // What went wrong stands at the fields.
        if (isSame) save.run(password).catch(() => undefined);
      }}
    >
      <Stack gap={40}>
        <Stack gap={16}>
          <Text as="p" tone="mid">
            {explanation}
          </Text>
          <PasswordField
            label={t('New password')}
            purpose="new"
            value={password}
            isDisabled={sample !== null}
            onChange={setPassword}
            error={
              save.error
                ? t('The password was not saved. Try again.')
                : undefined
            }
            autoFocus
          />
          <PasswordField
            label={t('The same password again')}
            purpose="new"
            value={repeated}
            isDisabled={sample !== null}
            onChange={setRepeated}
            error={
              isChecked && !isSame
                ? t('The two passwords are different')
                : undefined
            }
          />
        </Stack>
        <ActionRow>
          <Button
            variant="main"
            type="submit"
            isDisabled={!password || !repeated || save.isPending}
          >
            {save.isPending ? t('Saving…') : submitLabel}
          </Button>
        </ActionRow>
      </Stack>
    </form>
  );
}
