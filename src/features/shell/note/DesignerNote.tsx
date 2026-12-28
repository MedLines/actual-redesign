import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useSearchParams } from 'react-router';

import { useDevicePreferences, usePreferenceActions } from '@/data';
import { Button, CornerNote, Text } from '@/design-system';
import { DesignerLink, FeedbackMenu } from '@/features/shared';
import { DIALOG, paths } from '@/navigation';

/** Says once who designed the app, when someone opens a second page and has seen the first. */
export function DesignerNote() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const page = pathname.split('/')[1] ?? '';
  const [first, setFirst] = useState(page);
  const [hasMoved, setHasMoved] = useState(false);
  // The bare address leads on to a page by itself.
  if (first === '' && page !== '') setFirst(page);
  else if (!hasMoved && page !== first) setHasMoved(true);

  const isShown =
    hasMoved &&
    preferences?.['ui.designerNoteSeen'] === false &&
    // Settings says the same at the top.
    pathname !== paths.settings() &&
    !params.has(DIALOG);
  const [wasShown, setWasShown] = useState(false);
  if (isShown && !wasShown) setWasShown(true);
  const hasLeft = wasShown && !isShown;
  // Whatever took it away, it does not come back.
  useEffect(() => {
    if (hasLeft) void setDevicePreferences({ 'ui.designerNoteSeen': true });
  }, [hasLeft, setDevicePreferences]);

  if (!isShown) return null;
  return (
    <CornerNote
      label={t('About this redesign')}
      action={
        <FeedbackMenu
          trigger={<Button size="small">{t('Send feedback')}</Button>}
        />
      }
      onClose={() => void setDevicePreferences({ 'ui.designerNoteSeen': true })}
    >
      <DesignerLink size="body" />
      <Text size="small" tone="mid">
        {t('Tell me what feels confusing.')}
      </Text>
    </CornerNote>
  );
}
