import type { ComponentType } from 'react';

import type { ReportPageProps } from '../shared/reportProps';

import type { ReportMetas } from './reportKinds';
import { reportPages } from './reportPages';

type ReportBodyProps<Kind extends keyof ReportMetas> = {
  kind: Kind;
} & ReportPageProps<ReportMetas[Kind]>;

/** The page of a report, whatever its kind. */
export function ReportBody<Kind extends keyof ReportMetas>({
  kind,
  ...page
}: ReportBodyProps<Kind>) {
  const Page: ComponentType<ReportPageProps<ReportMetas[Kind]>> =
    reportPages[kind];
  return <Page {...page} />;
}
