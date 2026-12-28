import { useTranslation } from 'react-i18next';

import { hostOf } from '../server/hostOf';

import { useServerActions, useServerStatus } from '@/data';
import { Icon, Inline, Text, TextLink, toast } from '@/design-system';
import { paths } from '@/navigation';

/** The server that the list comes from. */
export function ServerLine() {
  const { t } = useTranslation();
  const { data: server } = useServerStatus();
  const { signOut } = useServerActions();
  if (!server) return null;

  if (server.state === 'none') {
    return (
      <Inline gap={12} justify="between">
        <Inline gap={8}>
          <Icon name="devices" size={16} />
          <Text tone="mid" weight="medium">
            {t('Using this browser only')}
          </Text>
        </Inline>
        <TextLink href={paths.server()}>{t('Set up sync')}</TextLink>
      </Inline>
    );
  }
  const isOnline = server.state === 'online';
  return (
    <Inline gap={12} justify="between">
      <Inline gap={8}>
        <Icon name={isOnline ? 'cloud' : 'cloud-off'} size={16} />
        <Text tone="mid" weight="medium" wrap="truncate">
          {isOnline
            ? hostOf(server.url)
            : t('{{host}} does not answer', { host: hostOf(server.url) })}
        </Text>
      </Inline>
      <Inline gap={16}>
        <TextLink href={paths.server()}>{t('Change')}</TextLink>
        {isOnline && !server.signedIn && (
          <TextLink href={paths.login()}>{t('Sign in')}</TextLink>
        )}
        {isOnline && server.signedIn && (
          <TextLink
            onPress={async () => {
              await signOut();
              toast({ text: t('You are signed out') });
            }}
          >
            {t('Log out')}
          </TextLink>
        )}
      </Inline>
    </Inline>
  );
}
