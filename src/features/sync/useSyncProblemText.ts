import { useTranslation } from 'react-i18next';

import type { SyncProblemType } from '@/data';

type SyncProblemText = { title: string; text: string };

/** What each sync problem means for the person, and what the fix does. */
export function useSyncProblemText(): (
  type: SyncProblemType,
) => SyncProblemText {
  const { t } = useTranslation();
  return type => {
    switch (type) {
      case 'out-of-sync':
        return {
          title: t('This device and the server do not match'),
          text: t(
            'Repair compares every change again. If that does not help, reset sync.',
          ),
        };
      case 'file-old-version':
        return {
          title: t('The way budgets sync has changed'),
          text: t(
            'Reset sync puts the budget of this device on the server. Other devices then download it again.',
          ),
        };
      case 'file-key-mismatch':
      case 'encrypt-failure':
        return {
          title: t('Your encryption key does not work any more'),
          text: t('Set a new password to encrypt the budget again and sync.'),
        };
      case 'missing-key':
        return {
          title: t('This device does not have the encryption key'),
          text: t('Enter the encryption password to sync this budget.'),
        };
      case 'file-not-found':
        return {
          title: t('This budget is not on the server'),
          text: t('Upload it to use it on your other devices.'),
        };
      case 'file-needs-upload':
        return {
          title: t('The upload of this budget did not finish'),
          text: t('Reset sync uploads the budget of this device again.'),
        };
      case 'file-has-reset':
        return {
          title: t('Another device has reset the sync'),
          text: t(
            'Take the budget from the server, or replace it with the one on this device.',
          ),
        };
      case 'file-has-new-key':
        return {
          title: t('Another device has changed the encryption password'),
          text: t('Enter the new password to sync this budget.'),
        };
      case 'invalid-schema':
        return {
          title: t('Another device uses a newer version of Actual'),
          text: t('Update Actual on this device to sync again.'),
        };
      case 'apply-failure':
        return {
          title: t('A change from the server could not be read'),
          text: t('Your changes stay on this device. Reload and sync again.'),
        };
      case 'token-expired':
        return {
          title: t('You are signed out of the server'),
          text: t('Sign in again to sync. Your changes stay on this device.'),
        };
      case 'network':
        return {
          title: t('The server does not answer'),
          text: t('Your changes stay on this device until it does.'),
        };
    }
  };
}
