import { useTranslation } from 'react-i18next';

import type { BankSyncProvider } from '@/data';
import type { Hue } from '@/design-system';

type ProviderKey = {
  /** The name of the key in `BankProviderStatus.credentials`. */
  id: string;
  label: string;
  /** `file` is read as text, `secret` is hidden while it is typed. */
  kind: 'text' | 'secret' | 'file';
};

export type ProviderGuide = {
  id: BankSyncProvider;
  name: string;
  region: string;
  hue: Hue;
  /** Where a person gets the keys. */
  url: string;
  keys: ProviderKey[];
};

/** The services that reach the banks, and the keys each one asks for. */
export function useProviderGuides(): Record<BankSyncProvider, ProviderGuide> {
  const { t } = useTranslation();
  return {
    goCardless: {
      id: 'goCardless',
      name: 'GoCardless',
      region: t('Banks in Europe'),
      hue: 'sky',
      url: 'https://actualbudget.org/docs/advanced/bank-sync/gocardless',
      keys: [
        { id: 'secretId', label: t('Secret ID'), kind: 'secret' },
        { id: 'secretKey', label: t('Secret key'), kind: 'secret' },
      ],
    },
    simpleFin: {
      id: 'simpleFin',
      name: 'SimpleFIN',
      region: t('Banks in North America'),
      hue: 'plum',
      url: 'https://bridge.simplefin.org/',
      keys: [{ id: 'setupToken', label: t('Token'), kind: 'secret' }],
    },
    pluggyai: {
      id: 'pluggyai',
      name: 'Pluggy.ai',
      region: t('Banks in Brazil'),
      hue: 'amber',
      url: 'https://actualbudget.org/docs/advanced/bank-sync/pluggyai',
      keys: [
        { id: 'clientId', label: t('Client ID'), kind: 'text' },
        { id: 'clientSecret', label: t('Client secret'), kind: 'secret' },
        {
          id: 'itemIds',
          label: t('Item IDs, with commas between'),
          kind: 'text',
        },
      ],
    },
    akahu: {
      id: 'akahu',
      name: 'Akahu',
      region: t('Banks in New Zealand'),
      hue: 'sea',
      url: 'https://my.akahu.nz/',
      keys: [
        { id: 'appToken', label: t('App ID token'), kind: 'secret' },
        { id: 'userToken', label: t('User access token'), kind: 'secret' },
      ],
    },
    enableBanking: {
      id: 'enableBanking',
      name: 'Enable Banking',
      region: t('Banks in Europe'),
      hue: 'pink',
      url: 'https://enablebanking.com/cp/applications',
      keys: [
        { id: 'applicationId', label: t('Application ID'), kind: 'text' },
        { id: 'secretKey', label: t('Secret key file'), kind: 'file' },
      ],
    },
  };
}
