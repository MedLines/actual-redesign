import { useTranslation } from 'react-i18next';

import { useProviderGuides } from './useProviderGuides';

import type { Account } from '@/data';

export type BankProblem = {
  title: string;
  text: string;
  /** What helps, and the words on its button. */
  fix: 'sync' | 'sign-in' | 'keys' | 'link';
  fixLabel: string;
  /** A page outside the app that helps too. */
  help?: { label: string; url: string };
};

/** Why the bank of an account did not answer, and what helps. */
export function useBankProblem(): (account: Account) => BankProblem | null {
  const { t } = useTranslation();
  const guides = useProviderGuides();
  return ({ account_sync_source, bank_sync_status }) => {
    if (!account_sync_source) return null;
    const { name, url } = guides[account_sync_source];
    switch (bank_sync_status) {
      case 'attention-required':
        return {
          title: t('Needs attention'),
          text: t(
            '{{name}} needs you to sign in there first. Then try again.',
            {
              name,
            },
          ),
          fix: 'sync',
          fixLabel: t('Try again'),
          help: { label: t('Open {{name}}', { name }), url },
        };
      case 'reauth-required':
        return {
          title: t('Login expired'),
          text: t(
            'The bank stopped giving access to this account, or your password there changed. Sign in again.',
          ),
          fix: 'sign-in',
          fixLabel: t('Sign in'),
        };
      case 'rate-limit-exceeded':
        return {
          title: t('Too many syncs'),
          text: t(
            'The bank allows only a few syncs a day. Try again tomorrow.',
          ),
          fix: 'sync',
          fixLabel: t('Try again'),
        };
      case 'timed-out':
        return {
          title: t('Timed out'),
          text: t('The bank took too long to answer. Try again later.'),
          fix: 'sync',
          fixLabel: t('Try again'),
        };
      case 'server-down':
        return {
          title: t('Bank is down'),
          text: t(
            '{{name}} could not be reached or is down for maintenance. Try again later.',
            { name },
          ),
          fix: 'sync',
          fixLabel: t('Try again'),
        };
      case 'not-configured':
        return {
          title: t('Keys are missing'),
          text: t(
            'The keys for {{name}} are missing. Fill them in again and syncing goes on.',
            { name },
          ),
          fix: 'keys',
          fixLabel: t('Set up'),
        };
      case 'account-missing':
        return {
          title: t('Account not found'),
          text: t(
            '{{name}} does not have this account any more. Link it again, or unlink it if you closed it at the bank.',
            { name },
          ),
          fix: 'link',
          fixLabel: t('Link again'),
        };
      case 'failed':
        return {
          title: t('Did not sync'),
          text: t('Something went wrong. Sign in again, or ask for help.'),
          fix: 'sign-in',
          fixLabel: t('Sign in'),
          help: {
            label: t('Ask for help'),
            url: 'https://actualbudget.org/contact/',
          },
        };
      default:
        return null;
    }
  };
}
