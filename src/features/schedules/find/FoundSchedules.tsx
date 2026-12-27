import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FoundScheduleRow } from './FoundScheduleRow';
import { useCreateFoundSchedules } from './useCreateFoundSchedules';

import type { DiscoveredSchedule } from '@/data';
import { Button, Dialog, Stack, Text } from '@/design-system';
import { useUndoToast } from '@/features/shared';

type FoundSchedulesProps = {
  found: readonly DiscoveredSchedule[];
  isOpen: boolean;
  onClose: () => void;
};

export function FoundSchedules({
  found,
  isOpen,
  onClose,
}: FoundSchedulesProps) {
  const { t } = useTranslation();
  const create = useCreateFoundSchedules();
  const showUndoToast = useUndoToast();
  // Creating them takes them off the list while the dialog closes.
  const [shown] = useState(found);
  const [pickedIds, setPickedIds] = useState<ReadonlySet<string>>(new Set());
  const picked = shown.filter(({ id }) => pickedIds.has(id));

  const toggle = (id: string, isPicked: boolean) => {
    const next = new Set(pickedIds);
    if (isPicked) next.add(id);
    else next.delete(id);
    setPickedIds(next);
  };
  const submit = async () => {
    await create.run(picked);
    onClose();
    showUndoToast(
      t('{{count}} schedules are added', {
        count: picked.length,
        defaultValue_one: '{{count}} schedule is added',
      }),
    );
  };

  return (
    <Dialog
      title={t('Find schedules')}
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void submit()}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isDisabled={picked.length === 0 || create.isPending}
        >
          {picked.length === 0
            ? t('Create schedules')
            : t('Create {{count}} schedules', {
                count: picked.length,
                defaultValue_one: 'Create {{count}} schedule',
              })}
        </Button>
      }
    >
      <Text as="p" tone="mid">
        {t('These keep coming back and are not scheduled yet.')}
      </Text>
      <Stack gap={12}>
        {shown.map(schedule => (
          <FoundScheduleRow
            key={schedule.id}
            schedule={schedule}
            isPicked={pickedIds.has(schedule.id)}
            onChange={isPicked => toggle(schedule.id, isPicked)}
          />
        ))}
      </Stack>
    </Dialog>
  );
}
