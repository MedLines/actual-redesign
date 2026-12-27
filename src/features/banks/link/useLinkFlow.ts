import { useState } from 'react';

import { useSaveKeys } from '../keys/useSaveKeys';
import { useProviderGuides } from '../useProviderGuides';

import { openBankPage } from './openBankPage';
import { guessCountry } from './useCountries';

import {
  type Account,
  type Bank,
  type BankProviderStatus,
  type BankSyncProvider,
  useBankActions,
  useBanks,
  useExternalAccounts,
  usePending,
} from '@/data';

type LinkStep = 'provider' | 'keys' | 'bank' | 'sign-in' | 'accounts';

/**
 * The way to a linked account: a service, its keys, a bank, a yes at the bank,
 * then its accounts. An account that was linked before starts at its bank.
 */
export function useLinkFlow(
  account: Account | undefined,
  providers: readonly BankProviderStatus[],
) {
  const guides = useProviderGuides();
  const { startBankAuthorization } = useBankActions();
  const [providerId, setProviderId] = useState<BankSyncProvider | null>(
    account?.account_sync_source ?? null,
  );
  const [country, setCountry] = useState(guessCountry);
  const [chosenBank, setChosenBank] = useState<Bank | null>(null);
  const [isAgain, setIsAgain] = useState(account?.account_sync_source != null);
  const [requisitionId, setRequisitionId] = useState<string>();

  const provider = providers.find(status => status.provider === providerId);
  const guide = providerId ? guides[providerId] : null;
  const keys = useSaveKeys(guide);
  const isReady = provider?.configured ?? false;
  const needsBank = isReady && (provider?.needsCountry ?? false);
  const banks = useBanks(providerId ?? 'goCardless', country ?? undefined, {
    enabled: needsBank && (country !== null || isAgain),
  });
  const bank =
    chosenBank ??
    (isAgain
      ? banks.data?.find(({ name }) => name === account?.bankName)
      : undefined);
  const accounts = useExternalAccounts(
    providerId ?? 'goCardless',
    requisitionId,
    { enabled: isReady && (!needsBank || requisitionId !== undefined) },
  );
  const signIn = usePending(async () => {
    if (!providerId || !bank) return;
    const { link, requisitionId: id } = await startBankAuthorization(
      providerId,
      bank.id,
    );
    if (link !== null) openBankPage(link);
    setRequisitionId(id);
  });

  const step = (): LinkStep => {
    if (!provider) return 'provider';
    if (!provider.configured) return 'keys';
    if (!needsBank || requisitionId !== undefined) return 'accounts';
    return bank ? 'sign-in' : 'bank';
  };
  return {
    step: step(),
    guides,
    guide,
    keys,
    country,
    setCountry,
    banks,
    bank,
    accounts,
    signIn,
    chooseProvider: setProviderId,
    chooseBank: setChosenBank,
    goBack: () => {
      setIsAgain(false);
      signIn.reset();
      if (bank) setChosenBank(null);
      else setProviderId(null);
    },
  };
}

export type LinkFlow = ReturnType<typeof useLinkFlow>;
