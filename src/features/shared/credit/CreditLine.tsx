import { useTranslation } from 'react-i18next';

import { designer } from './designer';
import { DesignerLink } from './DesignerLink';
import { FeedbackMenu } from './FeedbackMenu';

import { Button, Inline, TextLink } from '@/design-system';

type CreditLineProps = {
  /** `buttons` on a page with room for them, `links` at the end of a full one. */
  look?: 'links' | 'buttons';
};

/** Who designed the app and where to send feedback, at the end of a page. */
export function CreditLine({ look = 'links' }: CreditLineProps) {
  const { t } = useTranslation();
  if (look === 'buttons') {
    return (
      <Inline gap={8} justify="center" layout="wrap">
        <Button href={designer.site} isExternal>
          {t('Designed by {{name}}', { name: designer.name })}
        </Button>
        <FeedbackMenu trigger={<Button>{t('Send feedback')}</Button>} />
      </Inline>
    );
  }
  return (
    <Inline gap={16} justify="center" layout="wrap">
      <DesignerLink />
      <FeedbackMenu
        trigger={
          <TextLink size="small" isAlone>
            {t('Send feedback')}
          </TextLink>
        }
      />
    </Inline>
  );
}
