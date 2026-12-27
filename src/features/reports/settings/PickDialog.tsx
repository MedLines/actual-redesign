import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import {
  Button,
  Checkbox,
  Dialog,
  Inline,
  Stack,
  theme,
} from '@/design-system';

export type PickGroup = {
  id: string;
  /** Without one, its items stand on their own. */
  label?: string;
  items: readonly { id: string; label: string }[];
};

type PickDialogProps = {
  title: string;
  groups: readonly PickGroup[];
  value: readonly string[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (ids: string[]) => void;
  /** Under the list, what else decides. */
  children?: ReactNode;
};

const listClass = css({
  maxHeight: 280,
  overflowY: 'auto',
  // Room for the focus rings, which would be cut off at the edge.
  marginInline: `calc(-1 * ${theme.space[4]})`,
  padding: theme.space[4],
});
const partsClass = css({ paddingInlineStart: theme.space[28] });

/** Ticks things in a list, one by one or a whole group at a time. */
export function PickDialog({
  title,
  groups,
  value,
  isOpen,
  onClose,
  onSave,
  children,
}: PickDialogProps) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState(() => new Set(value));
  const idsOf = ({ items }: PickGroup) => items.map(({ id }) => id);
  const all = groups.flatMap(idsOf);
  const pick = (ids: readonly string[], isPicked: boolean) =>
    setPicked(
      before =>
        new Set(
          isPicked
            ? [...before, ...ids]
            : [...before].filter(id => !ids.includes(id)),
        ),
    );

  return (
    <Dialog
      title={title}
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => {
        onSave(all.filter(id => picked.has(id)));
        onClose();
      }}
      actions={
        <Button variant="main" size="large" type="submit">
          {t('Save')}
        </Button>
      }
    >
      <Stack gap={16}>
        <Inline gap={8}>
          <Button size="small" onPress={() => pick(all, true)}>
            {t('All')}
          </Button>
          <Button size="small" onPress={() => pick(all, false)}>
            {t('None')}
          </Button>
        </Inline>
        <div className={listClass}>
          <Stack gap={12}>
            {groups.map(group => {
              const count = idsOf(group).filter(id => picked.has(id)).length;
              const items = (
                <Stack gap={12}>
                  {group.items.map(({ id, label }) => (
                    <Checkbox
                      key={id}
                      isSelected={picked.has(id)}
                      onChange={isPicked => pick([id], isPicked)}
                    >
                      {label}
                    </Checkbox>
                  ))}
                </Stack>
              );
              return group.label === undefined ? (
                <div key={group.id}>{items}</div>
              ) : (
                <Stack key={group.id} gap={12}>
                  <Checkbox
                    isSelected={count > 0 && count === group.items.length}
                    isIndeterminate={count > 0 && count < group.items.length}
                    onChange={isPicked => pick(idsOf(group), isPicked)}
                  >
                    {group.label}
                  </Checkbox>
                  <div className={partsClass}>{items}</div>
                </Stack>
              );
            })}
          </Stack>
        </div>
        {children}
      </Stack>
    </Dialog>
  );
}
