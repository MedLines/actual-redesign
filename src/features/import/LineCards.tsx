import { useTranslation } from 'react-i18next';

import { ImportLineRow } from './ImportLineRow';
import type { ImportLine } from './importLines';
import { LineCard } from './LineCard';
import { ProblemCard } from './ProblemCard';
import type { ImportDraft } from './useImportDraft';

import { Amount, Card, EmptyState, Text } from '@/design-system';
import { sum } from '@/lib/money';

type LineCardsProps = {
  draft: ImportDraft;
  lines: readonly ImportLine[];
  accountId: string | null;
};

/** The lines of the file, by what will happen with them. */
export function LineCards({ draft, lines, accountId }: LineCardsProps) {
  const { t } = useTranslation();
  if (lines.length === 0 && draft.problems.length === 0) {
    return (
      <Card>
        <EmptyState
          icon="download"
          title={t('There are no transactions in this file.')}
        >
          {t('Choose another file, or change how this one is read.')}
        </EmptyState>
      </Card>
    );
  }
  const linesIn = (group: ImportLine['group']) =>
    lines.filter(line => line.group === group);
  const fresh = linesIn('new');
  const freshTotal = sum(
    fresh
      .filter(({ choice }) => choice === 'add')
      .map(({ candidate }) => candidate.amount),
  );
  const richer = linesIn('richer');
  const known = linesIn('known');
  const cards = [
    {
      id: 'new',
      title: t('New'),
      lines: fresh,
      total: (
        <Amount value={freshTotal} sign="always" fraction="hide" size="title" />
      ),
    },
    {
      id: 'richer',
      title: t('Already here, with something to add'),
      lines: richer,
      total: <Text size="title">{richer.length}</Text>,
    },
    {
      id: 'known',
      title: t('Already here'),
      lines: known,
      total: <Text size="title">{known.length}</Text>,
    },
  ].filter(card => card.lines.length > 0);
  return (
    <>
      {cards.map((card, index) => (
        <LineCard
          key={card.id}
          title={card.title}
          total={card.total}
          isLast={index === cards.length - 1 && draft.problems.length === 0}
        >
          {card.lines.map(line => (
            <ImportLineRow
              key={line.row}
              line={line}
              draft={draft}
              accountId={accountId}
            />
          ))}
        </LineCard>
      ))}
      <ProblemCard draft={draft} />
    </>
  );
}
