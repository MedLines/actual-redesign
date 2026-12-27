import { useTranslation } from 'react-i18next';

import { useSyncFixes } from './useSyncFixes';
import { useSyncProblemText } from './useSyncProblemText';

import { useSyncStatus } from '@/data';
import { Banner, Button } from '@/design-system';

/** Says why syncing stopped, with the buttons that put it right. */
export function SyncBanner() {
  const { t } = useTranslation();
  const { data: status } = useSyncStatus();
  const textOf = useSyncProblemText();
  const { buttons, isPending } = useSyncFixes();
  // The foot of the sidebar is enough for a server that does not answer.
  if (status?.state !== 'error' || status.problem.type === 'network') {
    return null;
  }
  const { type, fixes } = status.problem;
  const { title, text } = textOf(type);
  return (
    <Banner
      title={title}
      icon="alert"
      hue="red"
      actions={fixes
        .slice(0, 2)
        .reverse()
        .map(fix => (
          <Button
            key={fix}
            size="small"
            variant={fix === fixes[0] ? 'main' : 'light'}
            isDisabled={isPending}
            onPress={buttons[fix].run}
          >
            {isPending && fix === fixes[0] ? t('Working…') : buttons[fix].label}
          </Button>
        ))}
    >
      {text}
    </Banner>
  );
}
