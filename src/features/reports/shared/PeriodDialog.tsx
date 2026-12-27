import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Button,
  ChoiceTiles,
  DateField,
  Dialog,
  Grid,
  Inline,
  MonthField,
  Segmented,
  Stack,
  Text,
} from '@/design-system';

export type PeriodRange = {
  /** Months, or days where the report counts by day. */
  start: string;
  end: string;
  /** Moves along with today. */
  isLive: boolean;
};

export type PeriodOptions<Id extends string> = {
  choices: readonly { id: Id; label: string }[];
  /** `null` for a range of its own. */
  choice: Id | null;
  range: PeriodRange;
  unit: 'month' | 'day';
  /** Off where a range of dates always stays as it is. */
  hasLive?: boolean;
  min?: string;
  max?: string;
  onChoose: (choice: Id) => void;
  onRangeChange: (range: PeriodRange) => void;
};

type PeriodDialogProps<Id extends string> = PeriodOptions<Id> & {
  isOpen: boolean;
  onClose: () => void;
};

/** Which months or days a report covers: one of the usual periods, or from one date to another. */
export function PeriodDialog<Id extends string>({
  choices,
  choice,
  range,
  unit,
  hasLive = true,
  min,
  max,
  onChoose,
  onRangeChange,
  isOpen,
  onClose,
}: PeriodDialogProps<Id>) {
  const { t } = useTranslation();
  const [changed, setDraft] = useState<PeriodRange | null>(null);
  const draft = changed ?? range;

  const setStart = (start: string) =>
    setDraft({ ...draft, start, end: start > draft.end ? start : draft.end });
  const setEnd = (end: string) =>
    setDraft({ ...draft, end, start: end < draft.start ? end : draft.start });
  const labels = { from: t('From'), to: t('To') };

  return (
    <Dialog
      title={t('Period')}
      size="medium"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => {
        onRangeChange(draft);
        onClose();
      }}
      actions={
        <Button variant="main" size="large" type="submit">
          {unit === 'month' ? t('Show these months') : t('Show these days')}
        </Button>
      }
    >
      <Stack gap={20}>
        <ChoiceTiles
          label={t('Quick choices')}
          isLabelHidden
          look="tiles"
          value={choice}
          choices={choices}
          onChange={id => {
            onChoose(id);
            onClose();
          }}
        />
        <Grid phoneColumns={2}>
          {unit === 'month' ? (
            <>
              <MonthField
                label={labels.from}
                value={draft.start}
                min={min}
                max={max}
                onChange={setStart}
              />
              <MonthField
                label={labels.to}
                value={draft.end}
                min={min}
                max={max}
                onChange={setEnd}
              />
            </>
          ) : (
            <>
              <DateField
                label={labels.from}
                value={draft.start}
                onChange={setStart}
              />
              <DateField
                label={labels.to}
                value={draft.end}
                onChange={setEnd}
              />
            </>
          )}
        </Grid>
        {unit === 'month' && hasLive && (
          <Inline gap={12}>
            <Segmented
              label={t('Dates')}
              value={draft.isLive ? 'live' : 'fixed'}
              choices={[
                { id: 'live', label: t('Live') },
                { id: 'fixed', label: t('Fixed') },
              ]}
              onChange={id => setDraft({ ...draft, isLive: id === 'live' })}
            />
            <Text size="small" tone="soft">
              {draft.isLive
                ? t('Moves along with today')
                : t('Stays on these months')}
            </Text>
          </Inline>
        )}
      </Stack>
    </Dialog>
  );
}
