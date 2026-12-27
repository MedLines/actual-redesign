import { useTranslation } from 'react-i18next';

import { useUpcomingActions } from '../register/useUpcomingActions';
import type { UpcomingRow } from '../register/useUpcomingRows';

import { ActionList, Facts, Sheet } from '@/design-system';
import { useDayText } from '@/features/shared';

type UpcomingSheetProps = {
  row: UpcomingRow;
  payeeName: string;
  isOpen: boolean;
  onClose: () => void;
};

/** A payment that a schedule will make, and what can be done with it. */
export function UpcomingSheet({
  row,
  payeeName,
  isOpen,
  onClose,
}: UpcomingSheetProps) {
  const { t } = useTranslation();
  const dayText = useDayText();
  const actions = useUpcomingActions(row, payeeName);
  return (
    <Sheet title={payeeName} isOpen={isOpen} onOpenChange={onClose}>
      <Facts
        layout="columns"
        facts={[
          { id: 'date', label: t('Date'), value: dayText(row.date) },
          { id: 'amount', label: t('Amount'), value: row.amount },
        ]}
      />
      <ActionList
        label={payeeName}
        actions={actions.map(action => ({
          ...action,
          onPress: () => {
            onClose();
            action.onPress?.();
          },
        }))}
      />
    </Sheet>
  );
}
