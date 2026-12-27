import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useSyncLine } from './useSyncLine';

import { Icon, PlainButton, Text, theme } from '@/design-system';

/** The words stand under the names of the pages. */
const lineClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[12],
  '& > svg': { marginInline: theme.space[2] },
});
const pressableClass = css({
  display: 'flex',
  flex: 1,
  justifyContent: 'space-between',
});

/** The foot of the sidebar: where the changes are now. A press syncs. */
export function SyncState() {
  const { t } = useTranslation();
  const line = useSyncLine();
  if (!line) return null;
  const { icon, words, isProblem, syncNow, isPending } = line;

  const text = (
    <Text
      size="small"
      weight="medium"
      tone={isProblem ? 'negative' : 'soft'}
      wrap="none"
    >
      <span className={lineClass}>
        <Icon name={icon} size={15} />
        {words}
      </span>
    </Text>
  );
  if (!syncNow) return text;
  return (
    <PlainButton isFullWidth isDisabled={isPending} onPress={syncNow}>
      <span className={pressableClass}>
        {text}
        {isProblem && (
          <Text size="small" weight="medium">
            {t('Try again')}
          </Text>
        )}
      </span>
    </PlainButton>
  );
}
