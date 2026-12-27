import { useTranslation } from 'react-i18next';

import { OutsidePage } from './OutsidePage';
import { ServerForm } from './server/ServerForm';

import { useServerStatus } from '@/data';
import { Card, Inline, TextLink } from '@/design-system';
import { paths } from '@/navigation';

const GUIDE = 'https://actualbudget.org/docs/install/';

export function ServerPage() {
  const { t } = useTranslation();
  const { data: server } = useServerStatus();
  const canChangePassword =
    server?.state === 'online' && server.signedIn && server.hasPassword;
  return (
    <OutsidePage title={t('Connect to a server')} closeHref={paths.files()}>
      <Card inset="form">{server && <ServerForm server={server} />}</Card>
      <Inline gap={16}>
        <TextLink href={GUIDE} isExternal>
          {t('How to set up a server')}
        </TextLink>
        {canChangePassword && (
          <TextLink href={paths.changePassword()}>
            {t('Change password')}
          </TextLink>
        )}
      </Inline>
    </OutsidePage>
  );
}
