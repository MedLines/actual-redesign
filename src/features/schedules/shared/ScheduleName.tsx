import { css } from '@emotion/css';

import { Text, theme } from '@/design-system';

type ScheduleNameProps = {
  name: string;
  payeeName: string | null;
};

const nameClass = css({
  display: 'flex',
  alignItems: 'baseline',
  gap: theme.space[8],
  minWidth: 0,
  // Next to it, the payee gives way first.
  '& > :first-child': { flexShrink: 0, maxWidth: '100%' },
});

/** The name of a schedule, and who is paid when that is another name. */
export function ScheduleName({ name, payeeName }: ScheduleNameProps) {
  return (
    <span className={nameClass}>
      <Text wrap="truncate">{name}</Text>
      {payeeName && (
        <Text size="small" tone="soft" wrap="truncate">
          {payeeName}
        </Text>
      )}
    </span>
  );
}
