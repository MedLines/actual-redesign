import { useTranslation } from 'react-i18next';

import { type ServerStatus, useServerActions } from '@/data';
import { Button, Card, EmptyState } from '@/design-system';
import { paths } from '@/navigation';

/** In place of the settings when no server can ask the banks. */
export function NoServerCard({ state }: { state: ServerStatus['state'] }) {
  const { t } = useTranslation();
  const { sync } = useServerActions();
  const isOffline = state === 'offline';
  return (
    <Card>
      <EmptyState
        icon={isOffline ? 'cloud-off' : 'cloud'}
        action={
          isOffline ? (
            <Button onPress={() => void sync()}>{t('Try again')}</Button>
          ) : (
            <Button variant="main" href={paths.server()}>
              {t('Connect to a server')}
            </Button>
          )
        }
      >
        {isOffline
          ? t('Your server does not answer. Bank sync goes on when it is back.')
          : t('Bank sync needs a server')}
      </EmptyState>
    </Card>
  );
}
