import { useTranslation } from 'react-i18next';

import type { ImportLine, LineChoice } from './importLines';
import type { ImportDraft } from './useImportDraft';

import { useAccounts, useCategoryGroups } from '@/data';
import { Select, Text } from '@/design-system';

type LineControlProps = {
  line: ImportLine;
  draft: ImportDraft;
  accountId: string | null;
  /** Who the line is from, for screen readers. */
  name: string;
};

/** The category of a new line, or what happens with one that is there already. */
export function LineControl({
  line,
  draft,
  accountId,
  name,
}: LineControlProps) {
  const { t } = useTranslation();
  const { data: accounts } = useAccounts();
  const { data: groups } = useCategoryGroups();
  const { row, group, choice, outcome } = line;
  if (group === 'new') {
    const account = accounts?.find(({ id }) => id === accountId);
    if (account?.offbudget) {
      return <Text tone="dim">{t('Off budget')}</Text>;
    }
    const categoryOptions = [
      { label: '', options: [{ id: '', label: t('No category') }] },
      ...(groups ?? [])
        .filter(({ hidden }) => !hidden)
        .map(({ name: label, categories }) => ({
          label,
          options: categories
            .filter(({ hidden }) => !hidden)
            .map(category => ({ id: category.id, label: category.name })),
        })),
    ];
    return (
      <Select
        isLabelHidden
        look="row"
        label={t('Category of {{name}}', { name })}
        placeholder={t('Categorize')}
        value={draft.categoryOf(line)}
        isDisabled={choice === 'skip'}
        groups={categoryOptions}
        onChange={id => draft.pickCategory(row, id || null)}
      />
    );
  }
  if (outcome.status === 'skipped') return null;
  const choices: { id: LineChoice; label: string }[] = [
    { id: 'skip', label: t('Skip') },
    { id: 'add', label: t('Add as new') },
  ];
  return (
    <Select
      isLabelHidden
      look="row"
      label={t('What to do with {{name}}', { name })}
      value={choice}
      options={
        group === 'richer'
          ? [{ id: 'update', label: t('Update') }, ...choices]
          : choices
      }
      onChange={next => draft.choose(row, next)}
    />
  );
}
