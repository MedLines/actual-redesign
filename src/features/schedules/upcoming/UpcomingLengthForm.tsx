import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CustomLengthFields } from './CustomLengthFields';
import {
  type LengthPreset,
  lengthPresets,
  presetOf,
  readCustomLength,
  writeCustomLength,
} from './upcomingLength';
import { useLengthLabels } from './useLengthLabels';

import { usePreferenceActions } from '@/data';
import { Button, ChoiceTiles, Dialog } from '@/design-system';
import { useUndoToast } from '@/features/shared';

type UpcomingLengthFormProps = {
  length: string;
  isOpen: boolean;
  onClose: () => void;
};

export function UpcomingLengthForm({
  length,
  isOpen,
  onClose,
}: UpcomingLengthFormProps) {
  const { t } = useTranslation();
  const { presets } = useLengthLabels();
  const { setPreference } = usePreferenceActions();
  const showUndoToast = useUndoToast();
  const [choice, setChoice] = useState<LengthPreset | 'custom'>(
    presetOf(length) ?? 'custom',
  );
  const [custom, setCustom] = useState(readCustomLength(length));

  const save = async () => {
    await setPreference(
      'upcomingScheduledTransactionLength',
      choice === 'custom' ? writeCustomLength(custom) : choice,
    );
    onClose();
    showUndoToast(t('The upcoming length is changed'));
  };

  return (
    <Dialog
      title={t('Upcoming length')}
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void save()}
      actions={
        <Button variant="main" size="large" type="submit">
          {t('Save')}
        </Button>
      }
    >
      <ChoiceTiles
        label={t('Bills show up in your accounts this long before')}
        value={choice}
        choices={[
          ...lengthPresets.map(id => ({ id, label: presets[id] })),
          { id: 'custom', label: t('Custom') },
        ]}
        onChange={setChoice}
      />
      {choice === 'custom' && (
        <CustomLengthFields value={custom} onChange={setCustom} />
      )}
    </Dialog>
  );
}
