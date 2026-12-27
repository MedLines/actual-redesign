import type {
  Bank,
  BankProviderStatus,
  BankSyncProvider,
  ExternalAccount,
} from '../../types';

type ProviderSetup = Omit<BankProviderStatus, 'configured'>;

/** Every provider, with the keys Actual asks for. */
export const providers: ProviderSetup[] = [
  {
    provider: 'goCardless',
    needsCountry: true,
    credentials: ['secretId', 'secretKey'],
  },
  { provider: 'simpleFin', needsCountry: false, credentials: ['setupToken'] },
  {
    provider: 'pluggyai',
    needsCountry: false,
    credentials: ['clientId', 'clientSecret', 'itemIds'],
  },
  {
    provider: 'enableBanking',
    needsCountry: true,
    credentials: ['applicationId', 'secretKey'],
  },
  {
    provider: 'akahu',
    needsCountry: false,
    credentials: ['userToken', 'appToken'],
  },
];

export const configuredAtFirst: BankSyncProvider[] = [
  'goCardless',
  'simpleFin',
];

export const banks: Bank[] = [
  { id: 'cobalt-card', name: 'Cobalt Card' },
  { id: 'harbour-savings', name: 'Harbour Savings' },
  { id: 'nordhaven-bank', name: 'Nordhaven Bank' },
];

export const externalAccounts: ExternalAccount[] = [
  {
    id: 'nordhaven-current',
    name: 'Current account',
    bankName: 'Nordhaven Bank',
    mask: '4471',
    balance: 221436,
  },
  {
    id: 'nordhaven-joint',
    name: 'Joint account',
    bankName: 'Nordhaven Bank',
    mask: '8032',
    balance: 64210,
  },
  {
    id: 'cobalt-credit',
    name: 'Cobalt credit',
    bankName: 'Cobalt Card',
    mask: '1909',
    balance: -41280,
  },
  {
    id: 'harbour-easy',
    name: 'Easy access saver',
    bankName: 'Harbour Savings',
    mask: '7756',
    balance: 386223,
  },
];
