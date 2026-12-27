import { useMemo } from 'react';

import { useAddressSettings } from '../shared/useAddressSettings';

import { defaultMeta } from './defaultMeta';
import { ReportBody } from './ReportBody';
import type { ReportWidget } from './reportKinds';
import { useReportTitles } from './useReportTitles';

import { useDates } from '@/data';
import { paths, type ReportKind } from '@/navigation';

type UnsavedReportProps = {
  kind: ReportKind;
  /** Whole cents, what the plans for later start with. */
  monthlySaving: number;
};

/** A report whose settings stay in the address. */
export function UnsavedReport({ kind, monthlySaving }: UnsavedReportProps) {
  const { today } = useDates();
  const { titleOf, kindTerms } = useReportTitles();
  const start = useMemo(
    () => defaultMeta(today, monthlySaving)[kind],
    [today, monthlySaving, kind],
  );
  const { settings, change } = useAddressSettings('settings', start);
  const widget = {
    type: `${kind}-card`,
    meta: settings,
  } as Pick<ReportWidget, 'type' | 'meta'>;
  return (
    <ReportBody
      kind={kind}
      meta={settings}
      onChange={change}
      frame={{
        title: titleOf(widget),
        term: kindTerms[kind],
        backHref: paths.reports(),
      }}
    />
  );
}
