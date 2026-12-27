import { useTranslation } from 'react-i18next';

import { AddTagDialog } from './AddTagDialog';
import { DeleteTagDialog } from './DeleteTagDialog';
import { TagDetails } from './TagDetails';
import { TagList } from './TagList';
import { TagsMenu } from './TagsMenu';
import { TagTable } from './TagTable';
import { useVisibleTags } from './useVisibleTags';

import {
  Button,
  Card,
  EmptyState,
  Inline,
  PageHeader,
  PageLayout,
  SearchField,
  SidePanel,
  SkeletonRows,
  Switched,
  useHasSideColumn,
  useIsPhone,
} from '@/design-system';
import { LoadProblem, useLastItem } from '@/features/shared';
import { paths, useAddressState, useFormDialog } from '@/navigation';

export function TagsPage() {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const hasSideColumn = useHasSideColumn();
  const { tags, hiddenCount, search, setSearch, isError, retry } =
    useVisibleTags();
  const [openedId, setOpenedId] = useAddressState('tag');
  const lastOpenedId = useLastItem(openedId);
  const addDialog = useFormDialog('add-tag');
  const deleteDialog = useFormDialog('delete-tag');

  const tagWithId = (id: string | null) => tags?.find(tag => tag.id === id);
  const beside = tagWithId(openedId) ?? tags?.[0];
  const inPanel = tagWithId(lastOpenedId);
  /** Back closes the panel. Beside the list there is nothing to close. */
  const open = (id: string) => setOpenedId(id, { isStep: !hasSideColumn });
  const hasTags = tags !== undefined && tags.length > 0;

  const addButton = (
    <Button icon="plus" onPress={() => addDialog.open()}>
      {t('Add tag')}
    </Button>
  );
  const searchField = (
    <SearchField
      label={isPhone ? t('Search tags') : t('Search')}
      value={search}
      onChange={setSearch}
    />
  );

  return (
    <PageLayout
      header={
        <PageHeader
          title={t('Tags')}
          backHref={isPhone ? paths.more() : undefined}
          actions={
            <>
              {!isPhone && searchField}
              {!isPhone && addButton}
              <TagsMenu hiddenCount={hiddenCount} />
            </>
          }
        />
      }
      side={
        hasSideColumn &&
        beside && (
          <Card isStretched label={`#${beside.tag}`}>
            <Switched
              id={beside.id}
              order={tags?.indexOf(beside) ?? 0}
              axis="y"
            >
              <TagDetails
                tag={beside}
                onDelete={deleteDialog.open}
                onMerged={setOpenedId}
              />
            </Switched>
          </Card>
        )
      }
    >
      {isPhone && searchField}
      {isError && <LoadProblem onRetry={retry} />}
      {!tags && !isError && (
        <Card inset="list">
          <SkeletonRows label={t('Loading the tags')} hasHeader count={8} />
        </Card>
      )}
      {hasTags && !isPhone && (
        <TagTable
          tags={tags}
          currentId={hasSideColumn ? beside?.id : undefined}
          onOpen={open}
        />
      )}
      {hasTags && isPhone && (
        <>
          <TagList tags={tags} onOpen={open} />
          <Inline justify="center">{addButton}</Inline>
        </>
      )}
      {tags?.length === 0 && (
        <Card>
          {search === '' ? (
            <EmptyState action={addButton}>
              {t('Write #holiday in a note and it shows up here.')}
            </EmptyState>
          ) : (
            <EmptyState>{t('No tags match.')}</EmptyState>
          )}
        </Card>
      )}

      <SidePanel
        title={t('Tag')}
        isOpen={!hasSideColumn && openedId !== null && inPanel !== undefined}
        onOpenChange={() => setOpenedId(null)}
      >
        {inPanel && (
          <TagDetails
            key={inPanel.id}
            tag={inPanel}
            isInPanel
            onDelete={deleteDialog.open}
            onMerged={setOpenedId}
          />
        )}
      </SidePanel>
      <AddTagDialog
        key={addDialog.key}
        isOpen={addDialog.isOpen}
        onClose={addDialog.close}
      />
      <DeleteTagDialog
        tag={tagWithId(deleteDialog.itemId)}
        isOpen={deleteDialog.isOpen}
        onClose={deleteDialog.close}
      />
    </PageLayout>
  );
}
