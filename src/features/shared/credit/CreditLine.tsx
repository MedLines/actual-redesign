import { useTranslation } from 'react-i18next';

import { designer } from './designer';
import { FeedbackMenu } from './FeedbackMenu';

import { Button, Inline } from '@/design-system';

/** Who designed the app and where to send feedback, at the end of a page. */
export function CreditLine() {
  const { t } = useTranslation();
  return (
    <Inline gap={8} justify="center" layout="wrap">
      <Button href={designer.site} isExternal>
        {t('Designed by {{name}}', { name: designer.name })}
      </Button>
      <FeedbackMenu trigger={<Button>{t('Send feedback')}</Button>} />
    </Inline>
  );
}
