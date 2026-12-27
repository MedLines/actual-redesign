import { useTranslation } from 'react-i18next';

import { ReorderableList } from '../primitives/ReorderableList';
import { Switch } from '../primitives/Switch';
import { Text } from '../primitives/Text';

export type ColumnChoice = {
  id: string;
  label: string;
  isShown: boolean;
  /** Cannot be hidden, such as the amount. */
  isRequired?: boolean;
};

type ColumnPickerProps = {
  /** Every column of the table, in the order they show. */
  columns: readonly ColumnChoice[];
  onChange: (columns: ColumnChoice[]) => void;
};

/** Which columns a `Table` shows and in what order. It stands in a `Dialog`. */
export function ColumnPicker({ columns, onChange }: ColumnPickerProps) {
  const { t } = useTranslation();
  const reorder = (ids: string[]) =>
    onChange(ids.flatMap(id => columns.find(column => column.id === id) ?? []));
  const show = (id: string, isShown: boolean) =>
    onChange(
      columns.map(column =>
        column.id === id ? { ...column, isShown } : column,
      ),
    );
  return (
    <ReorderableList
      label={t('Columns')}
      onReorder={reorder}
      items={columns.map(column => ({
        id: column.id,
        label: column.label,
        content: <Text weight="medium">{column.label}</Text>,
        end: column.isRequired ? (
          <Text size="small" tone="soft">
            {t('Always shown')}
          </Text>
        ) : (
          <Switch
            label={t('Show {{name}}', { name: column.label })}
            isSelected={column.isShown}
            onChange={isShown => show(column.id, isShown)}
          />
        ),
      }))}
    />
  );
}
