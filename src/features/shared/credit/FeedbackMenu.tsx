import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { designer } from './designer';

import { Menu, MenuItem } from '@/design-system';

const FORM =
  'https://github.com/MedLines/actual-redesign/issues/new?template=feedback.yml';

/** Two ways to say what is confusing: GitHub needs an account, a message does not. */
export function FeedbackMenu({ trigger }: { trigger: ReactNode }) {
  const { t } = useTranslation();
  return (
    <Menu label={t('Send feedback')} trigger={trigger}>
      <MenuItem
        icon="external-link"
        detail={t('Private')}
        href={designer.contact}
        isExternal
      >
        {t('Write a message')}
      </MenuItem>
      <MenuItem
        icon="external-link"
        detail={t('Public')}
        href={FORM}
        isExternal
      >
        {t('Post on GitHub')}
      </MenuItem>
    </Menu>
  );
}
