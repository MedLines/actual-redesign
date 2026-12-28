import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router';

import { OutsidePage } from './OutsidePage';
import { hostOf } from './server/hostOf';
import { NewPasswordForm } from './server/NewPasswordForm';

import { useDemoServer, useServerActions, useServerStatus } from '@/data';
import { Card, toast } from '@/design-system';
import { paths } from '@/navigation';

export function ChangePasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: server } = useServerStatus();
  const { changePassword } = useServerActions();
  const isDemo = useDemoServer() !== null;
  if (!server) return null;
  if (server.state !== 'online' || !server.signedIn) {
    return <Navigate to={paths.login()} replace />;
  }
  return (
    <OutsidePage title={t('Change password')} closeHref={paths.server()}>
      <Card inset="form">
        <NewPasswordForm
          explanation={
            isDemo
              ? t('The password for {{host}}.', { host: hostOf(server.url) })
              : t(
                  'The password for {{host}}. Other devices will have to sign in again.',
                  { host: hostOf(server.url) },
                )
          }
          submitLabel={t('Change password')}
          onSave={async password => {
            await changePassword(password);
            toast({ text: t('The password is changed') });
            void navigate(paths.files());
          }}
        />
      </Card>
    </OutsidePage>
  );
}
