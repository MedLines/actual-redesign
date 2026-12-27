import { useTranslation } from 'react-i18next';

import { ApplyRuleDialog } from './apply/ApplyRuleDialog';
import { RuleList } from './list/RuleList';
import { RuleTable } from './list/RuleTable';
import { useRuleList } from './list/useRuleList';
import { PayeesWithoutRule } from './side/PayeesWithoutRule';
import { SortedShareCard } from './side/SortedShareCard';
import { TryTransactionCard } from './side/TryTransactionCard';
import { usePayeesWithoutRule } from './side/usePayeesWithoutRule';

import { useIsReadOnly, usePayees } from '@/data';
import {
  Button,
  Card,
  EmptyState,
  FilterChip,
  IconButton,
  PageHeader,
  PageLayout,
  SearchField,
  SkeletonRows,
  useIsPhone,
} from '@/design-system';
import { LoadProblem } from '@/features/shared';
import { paths, useDialog } from '@/navigation';

export function RulesPage() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const isPhone = useIsPhone();
  const list = useRuleList();
  const { data, groups, payeeId, isFiltered } = list;
  const { data: payees } = usePayees();
  const unsorted = usePayeesWithoutRule(data?.unsortedPayees);
  const { open: openRule } = useDialog('rule');
  const payeeName = payees?.find(({ id }) => id === payeeId)?.name;
  const add = () => openRule(payeeId ? `payee:${payeeId}` : undefined);

  const addButton = !isReadOnly && (
    <Button icon="plus" onPress={add}>
      {t('Add rule')}
    </Button>
  );
  const searchField = (
    <SearchField
      label={isPhone ? t('Search rules') : t('Search')}
      value={list.search}
      onChange={list.setSearch}
    />
  );
  const shareCard = data && (
    <SortedShareCard
      sortedCount={data.sortedCount}
      totalCount={data.totalCount}
    />
  );
  const tryCard = data && (
    <TryTransactionCard isStretched={!isPhone && unsorted.length === 0} />
  );

  return (
    <PageLayout
      header={
        <PageHeader
          title={t('Rules')}
          backHref={isPhone ? paths.more() : undefined}
          actions={
            isPhone ? (
              !isReadOnly && (
                <IconButton icon="plus" label={t('Add rule')} onPress={add} />
              )
            ) : (
              <>
                {searchField}
                {addButton}
              </>
            )
          }
        />
      }
      side={
        !isPhone && (
          <>
            {shareCard}
            {tryCard}
            {unsorted.length > 0 && <PayeesWithoutRule payees={unsorted} />}
          </>
        )
      }
    >
      {isPhone && searchField}
      {payeeName && (
        <div>
          <FilterChip
            surface="page"
            onEdit={() => list.setPayeeId(null)}
            onRemove={() => list.setPayeeId(null)}
          >
            {t('Rules of {{name}}', { name: payeeName })}
          </FilterChip>
        </div>
      )}
      {isPhone && !isFiltered && shareCard}
      {list.isError && <LoadProblem onRetry={list.retry} />}
      {!groups && !list.isError && (
        <Card inset="list">
          <SkeletonRows label={t('Loading the rules')} hasHeader count={8} />
        </Card>
      )}
      {groups?.length === 0 && (
        <Card isStretched>
          {isFiltered ? (
            <EmptyState>{t('No rules match.')}</EmptyState>
          ) : (
            <EmptyState action={addButton}>
              {isReadOnly
                ? t('No rules in this budget')
                : t('Rules fill in the payee and category for you.')}
            </EmptyState>
          )}
        </Card>
      )}
      {groups && groups.length > 0 && !isPhone && (
        <RuleTable
          groups={groups}
          highestCount={list.highestCount}
          opensAll={isFiltered}
        />
      )}
      {groups && groups.length > 0 && isPhone && (
        <RuleList groups={groups} opensAll={isFiltered} />
      )}
      {isPhone && !isFiltered && tryCard}
      <ApplyRuleDialog />
    </PageLayout>
  );
}
