import { useTranslation } from 'react-i18next';

import { FoundSchedules } from './FoundSchedules';

import { useDiscoveredSchedules } from '@/data';
import { Button, Dialog, Text } from '@/design-system';
import { useFormDialog } from '@/navigation';

/** Looks for payments that keep coming back and offers to schedule them. */
export function FindSchedulesDialog() {
  const { t } = useTranslation();
  const { key, isOpen, close } = useFormDialog('find-schedules');
  const { data: found } = useDiscoveredSchedules({ enabled: isOpen });
  if (!found) return null;
  if (found.length > 0) {
    return (
      <FoundSchedules key={key} found={found} isOpen={isOpen} onClose={close} />
    );
  }
  return (
    <Dialog
      title={t('Find schedules')}
      isOpen={isOpen}
      onOpenChange={close}
      actions={
        <Button variant="main" size="large" onPress={close}>
          {t('Done')}
        </Button>
      }
    >
      <Text as="p" tone="mid">
        {t('No other payments come back in a way that can be scheduled.')}
      </Text>
    </Dialog>
  );
}
