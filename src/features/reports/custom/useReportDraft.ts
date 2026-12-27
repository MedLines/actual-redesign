import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { isTransfer } from '../shared/transactionsBehind';
import { useAddressSettings } from '../shared/useAddressSettings';

import { freeName } from './freeName';

import {
  type CustomReport,
  defaultCustomReport,
  type NewCustomReport,
} from '@/data';

const MOST_ROWS = 10;

/** A report while someone changes it. The changes stay in the address. */
export function useReportDraft(
  saved: CustomReport | undefined,
  reports: readonly CustomReport[],
) {
  const { t } = useTranslation();
  const start = useMemo((): NewCustomReport => {
    if (saved) {
      const { id: _id, ...report } = saved;
      return report;
    }
    return {
      ...defaultCustomReport,
      name: freeName(
        t('New report'),
        reports.map(({ name }) => name),
      ),
      rowLimit: MOST_ROWS,
      conditions: [isTransfer(false)],
    };
  }, [saved, reports, t]);
  const { settings, change, reset } = useAddressSettings('changes', start);
  const isChanged = (Object.keys(settings) as (keyof NewCustomReport)[]).some(
    key => JSON.stringify(settings[key]) !== JSON.stringify(start[key]),
  );
  return { report: settings, change, reset, isChanged };
}
