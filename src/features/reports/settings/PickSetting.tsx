import { useTranslation } from 'react-i18next';

import { type PickGroup, PickDialog } from './PickDialog';

import { Button, SettingRow } from '@/design-system';
import { useAfterClose, useFormDialog } from '@/navigation';

type PickSettingProps = {
  /** Its name in the address, one for each setting of a page. */
  name: string;
  label: string;
  groups: readonly PickGroup[];
  /** Everything when undefined. */
  value: readonly string[] | undefined;
  onChange: (ids: string[] | undefined) => void;
};

/** A setting that takes some things out of a list: all of them, or a few. */
export function PickSetting({
  name,
  label,
  groups,
  value,
  onChange,
}: PickSettingProps) {
  const { t } = useTranslation();
  const dialog = useFormDialog(name);
  const afterClose = useAfterClose(dialog.isOpen);
  const ids = groups.flatMap(({ items }) => items.map(({ id }) => id));
  const picked = value ? ids.filter(id => value.includes(id)) : ids;
  return (
    <SettingRow label={label}>
      <Button
        variant="field"
        endIcon="chevron-down"
        onPress={() => dialog.open()}
      >
        {picked.length === ids.length
          ? t('All')
          : t('{{picked}} of {{total}}', {
              picked: picked.length,
              total: ids.length,
            })}
      </Button>
      <PickDialog
        key={dialog.key}
        title={label}
        groups={groups}
        value={picked}
        isOpen={dialog.isOpen}
        onClose={dialog.close}
        onSave={next =>
          afterClose(() =>
            onChange(next.length === ids.length ? undefined : next),
          )
        }
      />
    </SettingRow>
  );
}
