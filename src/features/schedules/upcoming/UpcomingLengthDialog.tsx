import { UpcomingLengthForm } from './UpcomingLengthForm';

import { usePreferences } from '@/data';
import { useFormDialog } from '@/navigation';

/** How far ahead schedules show in the accounts. */
export function UpcomingLengthDialog() {
  const { key, isOpen, close } = useFormDialog('upcoming-length');
  const { data: preferences } = usePreferences();
  if (!preferences) return null;
  return (
    <UpcomingLengthForm
      key={key}
      length={preferences.upcomingScheduledTransactionLength ?? '7'}
      isOpen={isOpen}
      onClose={close}
    />
  );
}
