import { useTranslation } from 'react-i18next';

import type { LinkFlow } from './useLinkFlow';

import { useDemoServer } from '@/data';
import { Text } from '@/design-system';

/** What happens at the bank, before going there. */
export function SignInStep({ flow }: { flow: LinkFlow }) {
  const { t } = useTranslation();
  const { guide, signIn } = flow;
  const opensPage = useDemoServer() === null;
  return (
    <>
      {opensPage && (
        <Text as="p" tone="mid">
          {t(
            'If the bank asks you to sign in, its own page opens. Come back here when you are done.',
          )}
        </Text>
      )}
      <Text as="p" tone="mid">
        {t(
          '{{name}} can read the transactions of your accounts. It cannot move money.',
          { name: guide?.name },
        )}
      </Text>
      {signIn.error && (
        <Text as="p" tone="negative">
          {t('The bank’s page could not be opened. Try again.')}
        </Text>
      )}
    </>
  );
}
