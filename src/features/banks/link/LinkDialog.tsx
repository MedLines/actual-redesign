import { useTranslation } from 'react-i18next';

import { ProviderKeyFields } from '../keys/ProviderKeyFields';

import { AccountsStep } from './AccountsStep';
import { BankStep } from './BankStep';
import { LinkActions } from './LinkActions';
import { ProviderStep } from './ProviderStep';
import { SignInStep } from './SignInStep';
import { useLinkChoices } from './useLinkChoices';
import { useLinkFlow } from './useLinkFlow';

import type { Account, BankProviderStatus } from '@/data';
import { Dialog } from '@/design-system';

type LinkDialogProps = {
  /** The account that gets a bank. Without one, the bank's accounts choose. */
  account: Account | undefined;
  providers: readonly BankProviderStatus[];
  isOpen: boolean;
  onClose: () => void;
};

export function LinkDialog({
  account,
  providers,
  isOpen,
  onClose,
}: LinkDialogProps) {
  const { t } = useTranslation();
  const flow = useLinkFlow(account, providers);
  const choices = useLinkChoices(flow, account, onClose);
  const { step, guide, bank, keys } = flow;

  const title = () => {
    switch (step) {
      case 'provider':
        return t('Link a bank account');
      case 'keys':
        return t('Set up {{name}}', { name: guide?.name });
      case 'bank':
        return t('Choose your bank');
      case 'sign-in':
        return t('Sign in to {{bank}}', { bank: bank?.name });
      case 'accounts':
        return t('Select linked accounts');
    }
  };
  return (
    <Dialog
      title={title()}
      size={step === 'accounts' ? 'large' : 'medium'}
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={
        step === 'keys'
          ? () => {
              // What went wrong stands below the fields.
              if (keys.isComplete) keys.save().catch(() => undefined);
            }
          : undefined
      }
      actions={
        step !== 'provider' && (
          <LinkActions flow={flow} choices={choices} onClose={onClose} />
        )
      }
    >
      {step === 'provider' && (
        <ProviderStep flow={flow} providers={providers} />
      )}
      {step === 'keys' && guide && (
        <ProviderKeyFields
          guide={guide}
          values={keys.values}
          hasError={keys.hasError}
          onChange={keys.change}
        />
      )}
      {step === 'bank' && <BankStep flow={flow} />}
      {step === 'sign-in' && <SignInStep flow={flow} />}
      {step === 'accounts' && <AccountsStep flow={flow} choices={choices} />}
    </Dialog>
  );
}
