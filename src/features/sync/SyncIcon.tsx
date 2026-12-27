import { useSyncLine } from './useSyncLine';

import { IconButton } from '@/design-system';

/** The state of the sync where there is only room for an icon. */
export function SyncIcon() {
  const line = useSyncLine();
  if (!line) return null;
  return (
    <IconButton
      icon={line.icon}
      label={line.words}
      size="row"
      look="quiet"
      isDisabled={line.isPending}
      onPress={line.syncNow}
    />
  );
}
