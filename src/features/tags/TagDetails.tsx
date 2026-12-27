import { useTranslation } from 'react-i18next';

import { TagDescription } from './TagDescription';
import { TagPayees } from './TagPayees';
import { useTagChanges } from './useTagChanges';
import type { TagWithTotals } from './useTagTotals';

import { useIsReadOnly } from '@/data';
import {
  AmountSummary,
  Button,
  Heading,
  HuePicker,
  Stack,
  Text,
} from '@/design-system';
import {
  DetailColumn,
  LastTwelveMonths,
  NameField,
  tagHue,
  transactionsPath,
  useDayText,
} from '@/features/shared';

type TagDetailsProps = {
  tag: TagWithTotals;
  /** A panel is short, so it leaves out who was paid. */
  isInPanel?: boolean;
  onDelete: (id: string) => void;
  /** The tag was renamed to one that existed and is now part of it. */
  onMerged: (targetId: string) => void;
};

/** What a tag adds up to, and everything you can change about it. */
export function TagDetails({
  tag,
  isInPanel = false,
  onDelete,
  onMerged,
}: TagDetailsProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const dayText = useDayText();
  const { rename, setHue, describe, setHidden } = useTagChanges(tag, onMerged);
  const hue = tagHue(tag);

  const summary = () => {
    if (tag.lastDate === null) {
      return isReadOnly
        ? t('Not used yet')
        : t('Not used yet. Write it in a note.');
    }
    const date = dayText(tag.lastDate);
    return tag.total > 0
      ? t('came in, last on {{date}}', { date })
      : t('spent, last on {{date}}', { date });
  };

  return (
    <DetailColumn
      actions={
        <>
          {tag.count > 0 && (
            <Button
              href={transactionsPath({
                conditions: [
                  { field: 'notes', op: 'hasTags', value: `#${tag.tag}` },
                ],
              })}
            >
              {t('{{count}} transactions', {
                count: tag.count,
                defaultValue_one: '{{count}} transaction',
              })}
            </Button>
          )}
          {!isReadOnly && (
            <>
              <Button onPress={() => void setHidden(!tag.hidden)}>
                {tag.hidden ? t('Show again') : t('Hide')}
              </Button>
              <Button tone="danger" onPress={() => onDelete(tag.id)}>
                {t('Delete')}
              </Button>
            </>
          )}
        </>
      }
    >
      <Stack gap={12}>
        <Stack gap={4}>
          {isReadOnly ? (
            <Heading level={2}>{`#${tag.tag}`}</Heading>
          ) : (
            <NameField
              key={tag.tag}
              label={t('Tag')}
              value={`#${tag.tag}`}
              onRename={name => void rename(name)}
            />
          )}
          <AmountSummary
            title={t('Total')}
            isTitleShown={false}
            value={Math.abs(tag.total)}
            detail={summary()}
          />
        </Stack>
        {tag.count > 0 && (
          <LastTwelveMonths
            label={t('#{{name}}, each of the last twelve months', {
              name: tag.tag,
            })}
            hue={hue}
            amountByMonth={tag.movedByMonth}
          />
        )}
      </Stack>
      {isReadOnly ? (
        tag.description && (
          <Text as="p" tone="mid">
            {tag.description}
          </Text>
        )
      ) : (
        <Stack gap={12}>
          <HuePicker
            label={t('Color')}
            value={hue}
            onChange={next => void setHue(next)}
          />
          <TagDescription
            key={tag.id}
            description={tag.description ?? ''}
            onChange={text => void describe(text)}
          />
        </Stack>
      )}
      {!isInPanel && <TagPayees tag={tag} />}
    </DetailColumn>
  );
}
