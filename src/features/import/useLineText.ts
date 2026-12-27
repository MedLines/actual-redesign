import { useTranslation } from 'react-i18next';

import type { ImportLine } from './importLines';

import { type ImportChanges, useCategoryGroups, usePayees } from '@/data';

type LineText = { name: string; detail: string | null };

const startsLarge = (text: string) =>
  text.charAt(0).toLocaleUpperCase() + text.slice(1);

const isSameText = (a: string, b: string) =>
  a.toLocaleLowerCase() === b.toLocaleLowerCase();

/** Who a line is from, and under it what the import does or what the bank wrote. */
export function useLineText(): (line: ImportLine) => LineText {
  const { t } = useTranslation();
  const { data: payees } = usePayees();
  const { data: groups } = useCategoryGroups();
  const payeeName = (id: string | null) =>
    payees?.find(payee => payee.id === id)?.name;
  const categoryName = (id: string) =>
    groups
      ?.flatMap(group => group.categories)
      .find(category => category.id === id)?.name ?? '';

  const changesText = (changes: ImportChanges) => {
    const parts = [
      changes.payee_name &&
        t('sets the payee to {{name}}', { name: changes.payee_name }),
      changes.category &&
        t('sets the category to {{name}}', {
          name: categoryName(changes.category),
        }),
      changes.notes && t('adds the note “{{note}}”', { note: changes.notes }),
      changes.cleared && t('marks it cleared'),
    ].filter(Boolean);
    return startsLarge(parts.join(', '));
  };

  return ({ candidate, outcome, choice, group }) => {
    const written = candidate.imported_payee ?? candidate.payee_name ?? '';
    if (outcome.status === 'new') {
      const name = outcome.transaction.payee_name ?? (written || t('No payee'));
      const isRenamed = written !== '' && !isSameText(written, name);
      return { name, detail: isRenamed ? written : (candidate.notes ?? null) };
    }
    const existingName =
      'existing' in outcome ? payeeName(outcome.existing.payee) : undefined;
    const name = existingName ?? (written || t('No payee'));
    if (choice === 'add') {
      return { name, detail: t('Comes in a second time') };
    }
    if (outcome.status === 'locked') {
      return { name, detail: t('Reconciled, so it stays as it is') };
    }
    if (outcome.status === 'deleted') {
      return { name, detail: t('You deleted it before') };
    }
    if (outcome.status === 'skipped') {
      return { name, detail: t('A rule leaves it out') };
    }
    if (group === 'richer' && outcome.status === 'updates') {
      return {
        name,
        detail:
          choice === 'skip'
            ? t('Stays as it is')
            : changesText(outcome.changes),
      };
    }
    return { name, detail: t('Nothing new in the file') };
  };
}
