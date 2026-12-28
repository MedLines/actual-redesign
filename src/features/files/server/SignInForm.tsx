import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ActionRow } from '../ActionRow';

import { hostOf } from './hostOf';

import { BudgetSourceError, usePending } from '@/data';
import { Button, PasswordField, Stack, Text } from '@/design-system';
import { useSampleValue } from '@/features/shared';

type SignInFormProps = {
  url: string;
  onSignIn: (password: string) => Promise<void>;
  /** Missing where the server does not offer it. */
  onSignInWithOpenId?: () => Promise<void>;
};

export function SignInForm({
  url,
  onSignIn,
  onSignInWithOpenId,
}: SignInFormProps) {
  const { t } = useTranslation();
  const sample = useSampleValue('password');
  const [password, setPassword] = useState(sample ?? '');
  const signIn = usePending(onSignIn);
  const openId = usePending(async () => onSignInWithOpenId?.());
  const isPending = signIn.isPending || openId.isPending;
  const error = () => {
    if (!signIn.error) return undefined;
    const isWrong =
      signIn.error instanceof BudgetSourceError &&
      signIn.error.code === 'wrong-password';
    return isWrong
      ? t('This is not the password. Check it and try again.')
      : t('The server did not answer. Try again.');
  };
  return (
    <form
      noValidate
      onSubmit={event => {
        event.preventDefault();
        // What went wrong stands at the field.
        signIn.run(password).catch(() => undefined);
      }}
    >
      <Stack gap={40}>
        <Stack gap={16}>
          <Text as="p" tone="mid">
            {hostOf(url)}
          </Text>
          <PasswordField
            label={t('Password')}
            value={password}
            isDisabled={sample !== null}
            onChange={value => {
              signIn.reset();
              setPassword(value);
            }}
            error={error()}
            autoFocus
          />
          {openId.error && (
            <div role="alert">
              <Text as="p" size="small" tone="negative">
                {t('OpenID did not answer. Try again, or use the password.')}
              </Text>
            </div>
          )}
        </Stack>
        <ActionRow>
          <Button
            variant="main"
            type="submit"
            isDisabled={!password || isPending}
          >
            {signIn.isPending ? t('Signing in…') : t('Sign in')}
          </Button>
          {onSignInWithOpenId && (
            <Button
              isDisabled={isPending}
              onPress={() => {
                signIn.reset();
                // What went wrong stands above the buttons.
                openId.run().catch(() => undefined);
              }}
            >
              {openId.isPending
                ? t('Waiting for OpenID')
                : t('Sign in with OpenID')}
            </Button>
          )}
        </ActionRow>
      </Stack>
    </form>
  );
}
