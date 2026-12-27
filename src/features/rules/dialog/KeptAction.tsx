import { useTranslation } from 'react-i18next';

import { useActionText } from '../text/useActionText';

import type { RuleAction } from '@/data';
import { Text } from '@/design-system';

type KeptActionProps = { action: RuleAction };

/** An action that this dialog can only show, such as one with a formula. */
export function KeptAction({ action }: KeptActionProps) {
  const { t } = useTranslation();
  const actionText = useActionText();
  return (
    <>
      <Text wrap="truncate">{actionText(action).text}</Text>
      <Text size="small" tone="soft">
        {t('Runs as it is and cannot be changed here')}
      </Text>
    </>
  );
}
