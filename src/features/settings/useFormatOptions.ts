import { useTranslation } from 'react-i18next';

import {
  type DateFormat,
  type FirstDayOfWeek,
  type NumberFormat,
  useDates,
} from '@/data';
import { currencies } from '@/lib/currencies';

const dateFormats: readonly DateFormat[] = [
  'MM/dd/yyyy',
  'dd/MM/yyyy',
  'yyyy-MM-dd',
  'MM.dd.yyyy',
  'dd.MM.yyyy',
  'dd-MM-yyyy',
];

const numberExamples: readonly { id: NumberFormat; label: string }[] = [
  { id: 'comma-dot', label: '123,456.78' },
  { id: 'dot-comma', label: '123.456,78' },
  { id: 'space-comma', label: '123 456,78' },
  { id: 'apostrophe-dot', label: '123’456.78' },
  { id: 'comma-dot-in', label: '1,23,456.78' },
];

/** What amounts and dates can look like, each shown as it will be. */
export function useFormatOptions() {
  const { t } = useTranslation();
  const { today, format } = useDates();
  const days: readonly { id: FirstDayOfWeek; label: string }[] = [
    { id: '0', label: t('Sunday') },
    { id: '1', label: t('Monday') },
    { id: '2', label: t('Tuesday') },
    { id: '3', label: t('Wednesday') },
    { id: '4', label: t('Thursday') },
    { id: '5', label: t('Friday') },
    { id: '6', label: t('Saturday') },
  ];
  return {
    numbers: numberExamples,
    dates: dateFormats.map(id => ({ id, label: format(today, id) })),
    days,
    currencies: currencies.map(({ code, name, symbol }) => ({
      id: code,
      label: code ? `${symbol} ${name}` : t('None'),
    })),
  };
}
