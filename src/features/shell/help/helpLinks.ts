import { paths } from '@/navigation';

const DOCS = 'https://actualbudget.org/docs';

export const communityLink = 'https://discord.gg/pRYNYr4W5A';
export const releasesLink = `${DOCS}/releases`;

const pagesWithHelp: readonly (readonly [path: string, page: string])[] = [
  [paths.reports(), '/reports/'],
  [paths.schedules(), '/schedules'],
  [paths.payees(), '/transactions/payees'],
  [paths.rules(), '/budgeting/rules'],
  [paths.tags(), '/transactions/tags'],
  [paths.banks(), '/advanced/bank-sync'],
  [paths.settings(), '/settings'],
  [paths.budget(), '/getting-started/envelope-budgeting'],
];

/** The part of the documentation about the page that is open. */
export function documentationLink(pathname: string): string {
  const page = pagesWithHelp.find(([path]) => pathname.startsWith(path))?.[1];
  return `${DOCS}${page ?? ''}`;
}
/** The app this is a redesign of. */
export const actualLink = 'https://actualbudget.org';
