import { useTranslation } from 'react-i18next';

import { useShownMonths } from '../shared/useShownMonths';

import { IconButton, PageHeader } from '@/design-system';
import { NoteButton } from '@/features/notes';
import { formatMonth, nextMonth, previousMonth, yearOf } from '@/lib/months';

/** The month, with the ones before and after it one press away. */
export function PhoneHeader() {
  const { t } = useTranslation();
  const { budgetMonths, currentMonth, month, goTo, step } = useShownMonths();
  const name = formatMonth(
    month,
    yearOf(month) === yearOf(currentMonth) ? 'MMMM' : 'MMM yyyy',
  );
  return (
    <PageHeader
      title={name}
      titleAction={<NoteButton noteId={`budget-${month}`} name={name} />}
      actions={
        <>
          {month !== currentMonth && (
            <IconButton
              icon="calendar"
              label={t('This month')}
              look="raised"
              onPress={() => goTo(currentMonth)}
            />
          )}
          <IconButton
            icon="chevron-left"
            label={t('Previous month')}
            look="raised"
            isDisabled={!budgetMonths.includes(previousMonth(month))}
            onPress={() => step(-1)}
          />
          <IconButton
            icon="chevron-right"
            label={t('Next month')}
            look="raised"
            isDisabled={!budgetMonths.includes(nextMonth(month))}
            onPress={() => step(1)}
          />
        </>
      }
    />
  );
}
