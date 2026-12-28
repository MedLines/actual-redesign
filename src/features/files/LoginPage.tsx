import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router';

import { OutsidePage } from './OutsidePage';
import { hostOf } from './server/hostOf';
import { NewPasswordForm } from './server/NewPasswordForm';
import { SignInForm } from './server/SignInForm';

import { useDemoServer, useServerActions, useServerStatus } from '@/data';
import { Card, TextLink } from '@/design-system';
import { paths } from '@/navigation';

/** Signs in to the server, or sets the first password of a new one. */
export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: server } = useServerStatus();
  const { signIn, signInWithOpenId, createPassword } = useServerActions();
  const isDemo = useDemoServer() !== null;
  if (!server) return null;
  if (server.state !== 'online')
    return <Navigate to={paths.server()} replace />;

  const enter =
    <Details extends unknown[]>(
      action: (...details: Details) => Promise<void>,
    ) =>
    async (...details: Details) => {
      await action(...details);
      void navigate(paths.files());
    };
  return (
    <OutsidePage
      title={server.hasPassword ? t('Sign in') : t('Set a password')}
      closeHref={paths.files()}
    >
      <Card inset="form">
        {server.hasPassword ? (
          <SignInForm
            url={server.url}
            onSignIn={enter(signIn)}
            onSignInWithOpenId={
              server.authMethods.includes('openid')
                ? enter(signInWithOpenId)
                : undefined
            }
          />
        ) : (
          <NewPasswordForm
            explanation={
              isDemo
                ? t('The password for {{host}}.', { host: hostOf(server.url) })
                : t(
                    'This server is new. Everyone who uses it signs in with this password.',
                  )
            }
            submitLabel={t('Set password')}
            onSave={enter(createPassword)}
          />
        )}
      </Card>
      <TextLink href={paths.files()}>{t('Use without a server')}</TextLink>
    </OutsidePage>
  );
}
