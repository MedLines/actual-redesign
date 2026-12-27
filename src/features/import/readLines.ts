import {
  type ImportCandidate,
  importCandidates,
  type ImportContext,
  type ImportProblem,
  type ImportSettings,
  type ParsedFile,
} from '@/data';

export type ReadLines = {
  candidates: ImportCandidate[];
  /** The number of each candidate in the file, from 0. */
  rows: number[];
  problems: ImportProblem[];
  /** Left out because they are from before the chosen day. */
  tooOldCount: number;
};

type ReadLinesOptions = ImportContext & {
  since: string | null;
  merges: boolean;
};

export function readLines(
  file: ParsedFile,
  settings: ImportSettings,
  { since, merges, ...context }: ReadLinesOptions,
): ReadLines {
  const { candidates, problems } = importCandidates(file, settings, context);
  const unread = new Set(problems.map(({ row }) => row));
  const total = candidates.length + unread.size;
  const rows = Array.from({ length: total }, (_, row) => row).filter(
    row => !unread.has(row),
  );
  const isRecent = (candidate: ImportCandidate | undefined) =>
    since === null || (candidate?.date ?? '') >= since;
  const recent = candidates.filter(isRecent);
  return {
    problems,
    rows: rows.filter((_, index) => isRecent(candidates[index])),
    tooOldCount: candidates.length - recent.length,
    candidates: recent.map(candidate => ({
      ...candidate,
      forceAddTransaction: !merges,
    })),
  };
}
