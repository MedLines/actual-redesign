import { useParams } from 'react-router';

import { CustomReportEditor } from './custom/CustomReportEditor';
import { LoadingReport } from './shared/LoadingReport';
import { MissingReport } from './shared/MissingReport';

import { useCustomReports } from '@/data';

/** A report that someone builds, new or saved before. */
export function CustomReportPage() {
  const { reportId } = useParams();
  const { data: reports } = useCustomReports();
  if (!reports) return <LoadingReport />;
  const saved = reports.find(({ id }) => id === reportId);
  if (reportId !== undefined && !saved) return <MissingReport />;
  return (
    <CustomReportEditor
      key={reportId ?? 'new'}
      saved={saved}
      reports={reports}
    />
  );
}
