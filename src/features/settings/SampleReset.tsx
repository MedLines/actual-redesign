import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { usePending, useSampleReset } from '@/data';
import { Button, Dialog, Text, TextLink } from '@/design-system';
import { paths, useDialog } from '@/navigation';

/** Takes the sample budgets back to how they were. Real budgets have none. */
export function SampleReset() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const resetSample = useSampleReset();
  const { isOpen, open, close } = useDialog('reset-sample');
  const reset = usePending(async () => {
    await resetSample?.();
    void navigate(paths.budget(), { replace: true });
  });
  if (!resetSample) return null;
  return (
    <>
      <TextLink onPress={() => open()}>{t('Start the sample again')}</TextLink>
      <Dialog
        title={t('Start the sample again?')}
        kind="alert"
        isOpen={isOpen}
        onOpenChange={close}
        actions={
          <>
            <Button
              variant="main"
              size="large"
              isDisabled={reset.isPending}
              onPress={() => void reset.run()}
            >
              {reset.isPending ? t('Starting again…') : t('Start again')}
            </Button>
            <Button size="large" onPress={close}>
              {t('Cancel')}
            </Button>
          </>
        }
      >
        <Text as="p" tone="mid">
          {t('Everything you changed in the sample budgets is lost.')}
        </Text>
      </Dialog>
    </>
  );
}
