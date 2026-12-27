import {
  Select as AriaSelect,
  Button,
  Header,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  SelectValue,
} from 'react-aria-components';

import { css } from '@emotion/css';

import { FieldFrame, type FieldProps } from '../internal/FieldFrame';
import {
  OptionRow,
  type Option,
  type OptionGroup,
} from '../internal/OptionRow';
import {
  fieldBox,
  listBoxClass,
  listPanelClass,
  optionClass,
  optionGroupLabelClass,
  truncate,
} from '../internal/styles';
import { motion } from '../motion';
import { media, theme } from '../theme';

import { Icon } from './Icon';

const { color, corner, space, text } = theme;

type SelectProps<Id extends string> = FieldProps & {
  value: Id | null;
  options?: readonly Option<Id>[];
  /** Options under headings, in place of `options`. */
  groups?: readonly OptionGroup<Id>[];
  /** `box` stands in a form, `quiet` ends a row of settings, `row` stands in a table. */
  look?: 'box' | 'quiet' | 'row';
  placeholder?: string;
  onChange: (value: Id) => void;
};

const buttonBase = {
  gap: space[8],
  letterSpacing: 'normal',
  cursor: 'pointer',
  '& svg': { marginLeft: 'auto', ...motion.move },
  '&[aria-expanded="true"] svg': { transform: 'rotate(180deg)' },
} as const;
const buttonClass = {
  box: css({ ...fieldBox('box'), ...buttonBase }),
  // The box shows under the pointer and reaches past the cell, so the words line up with the rest of the column.
  row: css({
    ...fieldBox('row'),
    ...buttonBase,
    width: `calc(100% + 2 * ${space[12]})`,
    height: space[32],
    margin: `0 -${space[12]}`,
    padding: `0 ${space[8]} 0 ${space[12]}`,
    borderRadius: corner.full,
    background: 'transparent',
    color: color.inkMid,
    fontSize: text.body,
    fontWeight: 'inherit',
    '& svg': { ...buttonBase['& svg'], color: color.inkDim },
    '&[data-hovered], &[data-focus-visible], &[aria-expanded="true"]': {
      background: color.fill,
    },
    [media.phone]: { height: space[40] },
  }),
  quiet: css({
    ...fieldBox('box'),
    ...buttonBase,
    width: '184px',
    height: theme.size.control,
    padding: `0 ${space[12]} 0 ${space[16]}`,
    border: 0,
    borderRadius: corner.full,
    background: color.fill,
    '&[data-hovered], &[aria-expanded="true"]': {
      background: color.fillHover,
    },
    [media.phone]: { width: '192px' },
  }),
};
const inCellClass = css({ flex: 1, minWidth: 0 });
const valueClass = css({
  ...truncate,
  '&[data-placeholder]': { color: color.inkDim },
});

/** Picks one from a list you can see at once. When the list is long enough to search, use `Autocomplete`. */
export function Select<Id extends string>({
  value,
  options = [],
  groups,
  look = 'box',
  placeholder,
  onChange,
  isDisabled,
  isRequired,
  ...frame
}: SelectProps<Id>) {
  const renderOption = (option: Option<Id>) => (
    <ListBoxItem
      key={option.id}
      id={option.id}
      textValue={option.label}
      isDisabled={option.isDisabled}
      className={optionClass}
    >
      {({ isSelected }) => (
        <OptionRow option={option} isSelected={isSelected} />
      )}
    </ListBoxItem>
  );
  const all = groups ? groups.flatMap(group => group.options) : options;
  return (
    <AriaSelect
      className={look === 'row' ? inCellClass : undefined}
      value={value}
      onChange={key => {
        if (key !== null) onChange(key as Id);
      }}
      placeholder={placeholder ?? ' '}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={frame.error !== undefined}
      validationBehavior="aria"
    >
      <FieldFrame {...frame}>
        <Button className={buttonClass[look]}>
          <SelectValue className={valueClass}>
            {({ isPlaceholder, defaultChildren }) =>
              isPlaceholder
                ? defaultChildren
                : all.find(option => option.id === value)?.label
            }
          </SelectValue>
          <Icon name="chevron-down" size={16} />
        </Button>
        <Popover className={listPanelClass} offset={6} containerPadding={12}>
          <ListBox className={listBoxClass}>
            {groups
              ? groups.map(group =>
                  group.label === undefined ? (
                    group.options.map(renderOption)
                  ) : (
                    <ListBoxSection key={group.label}>
                      <Header className={optionGroupLabelClass}>
                        {group.label}
                      </Header>
                      {group.options.map(renderOption)}
                    </ListBoxSection>
                  ),
                )
              : options.map(renderOption)}
          </ListBox>
        </Popover>
      </FieldFrame>
    </AriaSelect>
  );
}
