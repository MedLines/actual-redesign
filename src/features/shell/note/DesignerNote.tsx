import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useSearchParams } from 'react-router';

import { useDevicePreferences, usePreferenceActions } from '@/data';
import { Button, CornerNote, Text } from '@/design-system';
import { DesignerLink, FeedbackMenu } from '@/features/shared';
import { DIALOG, paths } from '@/navigation';

/** Someone has looked around by then. */
const AFTER_FIRST_USE = 2 * 60_000;
/** Someone who comes back later first sees the page they came for. */
const AFTER_OPENING = 10_000;

/** Says once who designed the app, some time after someone first used it. It stays until it is closed. */
export function DesignerNote() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const [isOpen, setIsOpen] = useState(false);
  const isNew = preferences?.['ui.designerNoteSeen'] === false;
  const firstUsedAt = preferences?.['ui.firstUsedAt'];

  useEffect(() => {
    if (!isNew || firstUsedAt === undefined) return;
    if (firstUsedAt === 0) {
      void setDevicePreferences({ 'ui.firstUsedAt': Date.now() });
      return;
    }
    const left = firstUsedAt + AFTER_FIRST_USE - Date.now();
    const timer = window.setTimeout(
      () => {
        setIsOpen(true);
        // Also for someone who leaves without closing it.
        void setDevicePreferences({ 'ui.designerNoteSeen': true });
      },
      Math.max(AFTER_OPENING, left),
    );
    return () => window.clearTimeout(timer);
  }, [isNew, firstUsedAt, setDevicePreferences]);

  // Settings says the same at the top, and a dialog comes first.
  const isAway = pathname === paths.settings() || params.has(DIALOG);
  if (!isOpen || isAway) return null;
  return (
    <CornerNote
      label={t('About this redesign')}
      action={
        <FeedbackMenu
          trigger={<Button size="small">{t('Send feedback')}</Button>}
        />
      }
      onClose={() => setIsOpen(false)}
    >
      <DesignerLink size="body" />
      <Text size="small" tone="mid">
        {t('Tell me what feels confusing.')}
      </Text>
    </CornerNote>
  );
}
