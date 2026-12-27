import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import {
  Card,
  CardHeader,
  media,
  Table,
  type TableColumn,
  theme,
  useIsPhone,
} from '@/design-system';

type LineCardProps = {
  title: string;
  /** How many lines there are, or what they add up to. */
  total: ReactNode;
  /** Runs down to the end of the page. */
  isLast?: boolean;
  /** `LineRow`s. */
  children: ReactNode;
};

// Ends where the amounts of the rows end.
const totalClass = css({
  paddingRight: theme.space[12],
  [media.phone]: { paddingRight: theme.space[8] },
});

/** Lines of the file that have the same thing in store. */
export function LineCard({ title, total, isLast, children }: LineCardProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const columns: TableColumn[] = [
    { id: 'check', label: '', width: 'check' },
    { id: 'date', label: t('Date'), width: 'date' },
    { id: 'picture', label: '', width: 'picture' },
    { id: 'name', label: t('Payee'), width: 'name' },
    { id: 'control', label: t('Category'), width: 'label' },
    { id: 'amount', label: t('Amount'), width: 'amount', align: 'end' },
  ];
  return (
    <Card inset="list" isStretched={isLast}>
      <CardHeader
        title={title}
        actions={<div className={totalClass}>{total}</div>}
      />
      {isPhone ? (
        children
      ) : (
        <Table label={title} columns={columns} rows="large">
          {children}
        </Table>
      )}
    </Card>
  );
}
