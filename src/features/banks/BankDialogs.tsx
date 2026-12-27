import { BankAccountDialog } from './account/BankAccountDialog';
import { BankProblemDialog } from './account/BankProblemDialog';
import { UnlinkDialog } from './account/UnlinkDialog';
import { ProviderKeysDialog } from './keys/ProviderKeysDialog';
import { RemoveKeysDialog } from './keys/RemoveKeysDialog';
import { LinkDialog } from './link/LinkDialog';
import { useProviderGuides } from './useProviderGuides';

import { useAccounts, useBankProviders } from '@/data';
import { useFormDialog } from '@/navigation';

/** What the page of the banks opens. The address says which and for what. */
export function BankDialogs() {
  const { data: accounts } = useAccounts();
  const { data: providers } = useBankProviders();
  const guides = useProviderGuides();
  const options = useFormDialog('bank-account');
  const problem = useFormDialog('bank-problem');
  const unlink = useFormDialog('unlink-bank');
  const link = useFormDialog('link-bank');
  const keys = useFormDialog('provider-keys');
  const removeKeys = useFormDialog('remove-provider-keys');
  if (!accounts || !providers) return null;

  const accountOf = (id: string | null) =>
    accounts.find(account => account.id === id);
  const guideOf = (id: string | null) =>
    Object.values(guides).find(guide => guide.id === id);
  const optionsAccount = accountOf(options.itemId);
  const problemAccount = accountOf(problem.itemId);
  const unlinkAccount = accountOf(unlink.itemId);
  const keysGuide = guideOf(keys.itemId);
  const removeGuide = guideOf(removeKeys.itemId);
  return (
    <>
      {optionsAccount && (
        <BankAccountDialog
          key={`options-${options.key}`}
          account={optionsAccount}
          isOpen={options.isOpen}
          onClose={options.close}
        />
      )}
      {problemAccount && (
        <BankProblemDialog
          account={problemAccount}
          isOpen={problem.isOpen}
          onClose={problem.close}
        />
      )}
      {unlinkAccount && (
        <UnlinkDialog
          key={`unlink-${unlink.key}`}
          account={unlinkAccount}
          isOpen={unlink.isOpen}
          onClose={unlink.close}
        />
      )}
      <LinkDialog
        key={`link-${link.key}`}
        account={accountOf(link.itemId)}
        providers={providers}
        isOpen={link.isOpen}
        onClose={link.close}
      />
      {keysGuide && (
        <ProviderKeysDialog
          key={`keys-${keys.key}`}
          guide={keysGuide}
          isOpen={keys.isOpen}
          onClose={keys.close}
        />
      )}
      {removeGuide && (
        <RemoveKeysDialog
          key={`remove-${removeKeys.key}`}
          guide={removeGuide}
          isOpen={removeKeys.isOpen}
          onClose={removeKeys.close}
        />
      )}
    </>
  );
}
