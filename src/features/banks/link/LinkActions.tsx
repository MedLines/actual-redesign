import { useTranslation } from 'react-i18next';

import type { LinkChoices } from './useLinkChoices';
import type { LinkFlow } from './useLinkFlow';

import { Button } from '@/design-system';

type LinkActionsProps = {
  flow: LinkFlow;
  choices: LinkChoices;
  onClose: () => void;
};

/** The buttons of a step: on, and back. */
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
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={!keys.isComplete || keys.isPending}
          >
            {keys.isPending ? t('Saving…') : t('Save and continue')}
          </Button>
          {back}
        </>
      );
    case 'sign-in':
      return (
        <>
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
          {back}
        </>
      );
    case 'accounts':
      return (
        <>
          <Button
            variant="main"
            size="large"
            isDisabled={choices.changed === 0 || choices.isPending}
            onPress={choices.save}
          >
            {choices.saveLabel}
          </Button>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
        </>
      );
    default:
      return back;
  }
}
