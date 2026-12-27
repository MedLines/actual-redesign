import { useTranslation } from 'react-i18next';

import type { LinkChoices } from './useLinkChoices';
import type { LinkFlow } from './useLinkFlow';

import { Button } from '@/design-system';

type LinkActionsProps = {
  flow: LinkFlow;
  choices: LinkChoices;
  onClose: () => void;
};

/** The buttons of a step: back, and on. */
export function LinkActions({ flow, choices, onClose }: LinkActionsProps) {
  const { t } = useTranslation();
  const { step, keys, signIn } = flow;
  const back = (
    <Button size="large" onPress={flow.goBack}>
      {t('Back')}
    </Button>
  );
  switch (step) {
    case 'keys':
      return (
        <>
          {back}
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={!keys.isComplete || keys.isPending}
          >
            {keys.isPending ? t('Saving…') : t('Save and continue')}
          </Button>
        </>
      );
    case 'sign-in':
      return (
        <>
          {back}
          <Button
            variant="main"
            size="large"
            isDisabled={signIn.isPending}
            onPress={() => {
              // What went wrong stands in the dialog.
              signIn.run().catch(() => undefined);
            }}
          >
            {signIn.isPending
              ? t('Waiting for the bank…')
              : t('Continue to the bank')}
          </Button>
        </>
      );
    case 'accounts':
      return (
        <>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
          <Button
            variant="main"
            size="large"
            isDisabled={choices.changed === 0 || choices.isPending}
            onPress={choices.save}
          >
            {choices.saveLabel}
          </Button>
        </>
      );
    default:
      return back;
  }
}
