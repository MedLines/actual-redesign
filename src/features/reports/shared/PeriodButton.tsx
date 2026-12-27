import { useTranslation } from 'react-i18next';

import { PeriodDialog, type PeriodOptions } from './PeriodDialog';

import { Button, VisuallyHidden } from '@/design-system';
import { useAfterClose, useFormDialog } from '@/navigation';

type PeriodButtonProps<Id extends string> = PeriodOptions<Id> & {
  /** The period in a few words, `6 months`. */
  name: string;
  /** What it stands on. */
  surface: 'card' | 'page';
};

/** Shows the period of a report and opens the dialog that changes it. */
export function PeriodButton<Id extends string>({
  name,
  surface,
  ...options
}: PeriodButtonProps<Id>) {
  const { t } = useTranslation();
  const dialog = useFormDialog('period');
  const afterClose = useAfterClose(dialog.isOpen);
  return (
    <>
      <Button
        variant={surface === 'card' ? 'field' : 'light'}
        endIcon="chevron-down"
        isFullWidth
        onPress={() => dialog.open()}
      >
        <VisuallyHidden>{t('Period')} </VisuallyHidden>
        {name}
      </Button>
      <PeriodDialog
        key={dialog.key}
        {...options}
        onChoose={id => afterClose(() => options.onChoose(id))}
        onRangeChange={range => afterClose(() => options.onRangeChange(range))}
        isOpen={dialog.isOpen}
        onClose={dialog.close}
      />
    </>
  );
}
