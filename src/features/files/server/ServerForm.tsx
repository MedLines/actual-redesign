import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { ActionRow } from '../ActionRow';

import {
  BudgetSourceError,
  type ServerStatus,
  useDemoServer,
  usePending,
  useServerActions,
} from '@/data';
import { Button, Stack, Text, TextField } from '@/design-system';
import { paths } from '@/navigation';

/** The address of the server that keeps the budgets in sync. */
export function ServerForm({ server }: { server: ServerStatus }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setServer } = useServerActions();
  const hasServer = server.state !== 'none';
  const demoServer = useDemoServer();
  const [url, setUrl] = useState(hasServer ? server.url : (demoServer ?? ''));
  const connect = usePending(async (address: string) => {
    await setServer(address);
    void navigate(paths.login());
  });
  const leave = usePending(async () => {
    await setServer(null);
    void navigate(paths.files());
  });

  const error = () => {
    if (!connect.error) return undefined;
    const isWritingError =
      connect.error instanceof BudgetSourceError &&
      connect.error.code === 'invalid-value';
    return isWritingError
      ? t('This is not a server address. It looks like https://example.com.')
      : t('The server does not answer. Check the address and try again.');
  };
  return (
    <form
      noValidate
      onSubmit={event => {
        event.preventDefault();
        // What went wrong stands at the field.
        connect.run(url.trim()).catch(() => undefined);
      }}
    >
      <Stack gap={40}>
        <Stack gap={16}>
          {!(hasServer && demoServer !== null) && (
            <Text as="p" tone="mid">
              {hasServer
                ? t('Connecting to another server signs you out of this one.')
                : t(
                    'A server keeps your budgets in sync between devices. You run it yourself.',
                  )}
            </Text>
          )}
          <TextField
            type="url"
            label={t('Server address')}
            placeholder={t('https://example.com')}
            value={url}
            isDisabled={demoServer !== null}
            onChange={value => {
              connect.reset();
              setUrl(value);
            }}
            error={error()}
          />
        </Stack>
        <ActionRow>
          <Button
            variant="main"
            type="submit"
            isDisabled={!url.trim() || connect.isPending}
          >
            {connect.isPending ? t('Connecting…') : t('Connect')}
          </Button>
          {hasServer ? (
            <Button
              isDisabled={leave.isPending}
              onPress={() => void leave.run()}
            >
              {t('Stop using a server')}
            </Button>
          ) : (
            <>
              {demoServer === null && (
                <Button onPress={() => setUrl(window.location.origin)}>
                  {t('Use the current domain')}
                </Button>
              )}
              <Button href={paths.files()}>{t('Use without a server')}</Button>
            </>
          )}
        </ActionRow>
      </Stack>
    </form>
  );
}
