import { useMemo, useState } from 'react';

import { buildLines, type ImportLine, type LineChoice } from './importLines';
import { readLines } from './readLines';
import { useOutcomes } from './useOutcomes';
import { useParsedFile } from './useParsedFile';

import {
  completeSettings,
  type ImportFile,
  type ImportProblem,
  type ImportSettings,
  type ParsedFile,
  useCategoryGroups,
  useMoney,
} from '@/data';

/** What is chosen for this file alone. The rest is remembered for the account. */
export type FileChoices = {
  /** Leaves out everything before this day. */
  since: string | null;
  merges: boolean;
  clears: boolean;
};

export type ImportDraft = {
  file: ImportFile;
  parsed: ParsedFile | null;
  /** With everything filled in that the file says itself. */
  settings: ImportSettings;
  /** `null` while the file says how its dates are written. */
  chosenDateFormat: ImportSettings['dateFormat'];
  changeSettings: (fields: Partial<ImportSettings>) => void;
  choices: FileChoices;
  changeChoices: (fields: Partial<FileChoices>) => void;
  /** `null` while the file is read. */
  lines: ImportLine[] | null;
  problems: ImportProblem[];
  tooOldCount: number;
  choose: (row: number, choice: LineChoice) => void;
  categoryOf: (line: ImportLine) => string | null;
  /** The categories that were picked here, by the row of the file. */
  pickedCategories: ReadonlyMap<number, string | null>;
  pickCategory: (row: number, categoryId: string | null) => void;
  /** Why the file could not be read. */
  error: unknown;
  /** Why it is not known what the lines would do. */
  previewError: unknown;
};

type ImportDraftOptions = {
  file: ImportFile;
  accountId: string | null;
  savedSettings: ImportSettings;
};

/** A file on its way into an account: how it is read, and what each line will do. */
export function useImportDraft({
  file,
  accountId,
  savedSettings,
}: ImportDraftOptions): ImportDraft {
  const [chosenSettings, setChosenSettings] = useState(savedSettings);
  const [choices, setChoices] = useState<FileChoices>({
    since: null,
    merges: true,
    clears: true,
  });
  const [lineChoices, setLineChoices] = useState<
    ReadonlyMap<number, LineChoice>
  >(new Map());
  const [pickedCategories, setPickedCategories] = useState<
    ReadonlyMap<number, string | null>
  >(new Map());
  const { data: groups } = useCategoryGroups();
  const { currency } = useMoney().settings;
  const { parsed, error } = useParsedFile(file, chosenSettings.fileOptions);

  const settings = useMemo(
    () => (parsed ? completeSettings(parsed, chosenSettings) : chosenSettings),
    [parsed, chosenSettings],
  );
  const { since, merges, clears } = choices;
  const read = useMemo(
    () =>
      parsed && groups
        ? readLines(parsed, settings, {
            categories: groups.flatMap(group => group.categories),
            currency,
            since,
            merges,
          })
        : null,
    [parsed, groups, currency, settings, since, merges],
  );
  const { preview, error: previewError } = useOutcomes({
    accountId,
    read,
    defaultCleared: clears,
    reimportDeleted: settings.reimportDeleted,
  });

  return {
    file,
    parsed,
    settings,
    chosenDateFormat: chosenSettings.dateFormat,
    changeSettings: fields =>
      setChosenSettings({
        ...settings,
        dateFormat: chosenSettings.dateFormat,
        ...fields,
      }),
    choices,
    changeChoices: fields => setChoices({ ...choices, ...fields }),
    lines: preview && buildLines({ ...preview, choices: lineChoices }),
    problems: read?.problems ?? [],
    tooOldCount: read?.tooOldCount ?? 0,
    choose: (row, choice) =>
      setLineChoices(new Map(lineChoices).set(row, choice)),
    categoryOf: ({ row, outcome }) => {
      const picked = pickedCategories.get(row);
      if (picked !== undefined) return picked;
      if (outcome.status === 'new') return outcome.transaction.category;
      return 'existing' in outcome ? outcome.existing.category : null;
    },
    pickedCategories,
    pickCategory: (row, categoryId) =>
      setPickedCategories(new Map(pickedCategories).set(row, categoryId)),
    error,
    previewError,
  };
}
