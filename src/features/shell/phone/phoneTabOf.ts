import { paths } from '@/navigation';

export type PhoneTab = 'budget' | 'accounts' | 'reports' | 'more';

/** Where the pages of each tab start. Importing a file is done from an account. */
const startsOf: [PhoneTab, string[]][] = [
  ['budget', [paths.budget()]],
  ['accounts', [paths.accounts(), paths.importTransactions()]],
  ['reports', [paths.reports()]],
];

/** The tab a page belongs to. Every page without a tab of its own is in More. */
export function phoneTabOf(pathname: string): PhoneTab {
  const found = startsOf.find(([, starts]) =>
    starts.some(
      start => pathname === start || pathname.startsWith(`${start}/`),
    ),
  );
  return found?.[0] ?? 'more';
}
