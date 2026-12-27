import { LoadingReport } from '../shared/LoadingReport';

import { UnsavedReport } from './UnsavedReport';
import { useMonthlySaving } from './useMonthlySaving';

import type { ReportKind } from '@/navigation';

/** A report that is on no card. */
export function StandaloneReport({ kind }: { kind: ReportKind }) {
  const monthlySaving = useMonthlySaving();
  return monthlySaving === undefined ? (
    <LoadingReport />
  ) : (
    <UnsavedReport kind={kind} monthlySaving={monthlySaving} />
  );
}
