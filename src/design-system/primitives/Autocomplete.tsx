import { useRef, useState } from 'react';
import {
  ComboBox,
  Header,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
} from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { ComboInput } from '../internal/ComboInput';
import { FieldFrame, type FieldProps } from '../internal/FieldFrame';
import { HighlightFirst } from '../internal/HighlightFirst';
import {
  OptionRow,
  type Option,
  type OptionGroup,
} from '../internal/OptionRow';
import {
  listBoxClass,
  listPanelClass,
  optionClass,
  optionGroupLabelClass,
  type FieldLook,
} from '../internal/styles';
import { theme } from '../theme';

import { Icon } from './Icon';

type AutocompleteProps = FieldProps & {
  /** The id of the choice. */
  value: string | null;
  /** Payees or categories under their headings. One group without a label is a plain list. */
  groups: readonly OptionGroup[];
  look?: FieldLook;
  placeholder?: string;
  autoFocus?: boolean;
  onChange: (value: string | null) => void;
  /** Offers to add what was typed when nothing has that name. */
  onCreate?: (name: string) => void;
};

const createId = 'create-new';
// Wider than a narrow field in a table, so names can be read.
const panelClass = css({
  '&&': { minWidth: 'max(var(--trigger-width), 256px)' },
});
const fieldClass = css({ position: 'relative', minWidth: 0 });
const chevronClass = css({
  position: 'absolute',
  insetBlock: 0,
  right: `var(--field-inset, ${theme.space[12]})`,
  display: 'grid',
  alignItems: 'center',
  color: theme.color.ink,
  pointerEvents: 'none',
});
const emptyClass = css({
  padding: `${theme.space[8]} ${theme.space[12]}`,
  color: theme.color.popoverQuiet,
});

const matches = (label: string, typed: string) =>
  label.toLocaleLowerCase().includes(typed.trim().toLocaleLowerCase());

/** What was typed in full, or the only one left, so leaving the field keeps it. */
function matchOf(options: readonly Option[], typed: string) {
  const name = typed.trim().toLocaleLowerCase();
  if (name === '') return undefined;
  return (
    options.find(option => option.label.toLocaleLowerCase() === name) ??
    (options.length === 1 ? options[0] : undefined)
  );
}

/** Picks one from a long list by typing a part of its name: a payee, a category, an account. */
export function Autocomplete({
  value,
  groups,
  look = 'box',
  placeholder,
  autoFocus,
  onChange,
  onCreate,
  isDisabled,
  isRequired,
  ...frame
}: AutocompleteProps) {
  const { t } = useTranslation();
  const options = groups.flatMap(group => group.options);
  const chosen = options.find(option => option.id === value)?.label ?? '';

  // What is typed while searching. Nothing typed means the choice is shown.
  const [typed, setTyped] = useState<string | null>(null);
  const isSearching = typed !== null && typed !== chosen;
  // A name that is being made is not a search for one that looks like it.
  const isCreating = useRef(false);
  const shownGroups = groups
    .map(group => ({
      ...group,
      options: isSearching
        ? group.options.filter(option => matches(option.label, typed))
        : group.options,
    }))
    .filter(group => group.options.length > 0);
  const shownOptions = shownGroups.flatMap(group => group.options);
  const canCreate =
    onCreate !== undefined &&
    isSearching &&
    typed.trim() !== '' &&
    !options.some(
      option => option.label.toLowerCase() === typed.trim().toLowerCase(),
    );

  // Like a `Select`, where only what is in the list can be chosen.
  const hasChevron = look === 'box' && onCreate === undefined;
  const firstMatch = shownOptions.find(option => !option.isDisabled);
  const keepMatch = () => {
    const match = isSearching ? matchOf(shownOptions, typed) : undefined;
    if (match && match.id !== value) onChange(match.id);
  };

  const renderOption = (option: Option) => (
    <ListBoxItem
      key={option.id}
      id={option.id}
      textValue={option.label}
      isDisabled={option.isDisabled}
      className={optionClass}
    >
      <OptionRow option={option} isSelected={option.id === value} />
    </ListBoxItem>
  );

  return (
    <ComboBox
      inputValue={typed ?? chosen}
      onInputChange={text => {
        isCreating.current = false;
        setTyped(text);
      }}
      value={value}
      onChange={key => {
        if (key === createId) {
          // The new name stays in the field until it is a choice. An empty moment in between would open the list again.
          const name = (typed ?? '').trim();
          setTyped(name);
          isCreating.current = true;
          onCreate?.(name);
          return;
        }
        if (key !== value) onChange(key === null ? null : String(key));
        setTyped(null);
      }}
      onBlur={() => {
        if (typed?.trim() === '' && value !== null) onChange(null);
        else if (!isCreating.current) keepMatch();
        isCreating.current = false;
        setTyped(null);
      }}
      // The options arrive filtered, so React Aria must not build its own filtered copy of the list.
      items={shownOptions}
      // It opens for typing, an arrow key or a press on the field. A form that puts the cursor here covers nothing.
      menuTrigger="input"
      allowsEmptyCollection
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={frame.error !== undefined}
      validationBehavior="aria"
    >
      {isSearching && typed.trim() !== '' && (
        <HighlightFirst
          optionId={firstMatch?.id ?? (canCreate ? createId : undefined)}
        />
      )}
      <FieldFrame {...frame}>
        <div className={fieldClass}>
          <ComboInput
            look={look}
            hasChevron={hasChevron}
            placeholder={placeholder}
            autoFocus={autoFocus}
          />
          {hasChevron && (
            <span className={chevronClass}>
              <Icon name="chevron-down" size={16} />
            </span>
          )}
        </div>
        <Popover
          className={`${listPanelClass} ${panelClass}`}
          placement="bottom start"
          offset={6}
          containerPadding={12}
          maxHeight={280}
        >
          <ListBox
            className={listBoxClass}
            renderEmptyState={() => (
              <div className={emptyClass}>{t('Nothing found')}</div>
            )}
          >
            {canCreate && (
              <ListBoxItem
                id={createId}
                textValue={typed}
                className={optionClass}
              >
                {t('Create “{{name}}”', { name: typed.trim() })}
              </ListBoxItem>
            )}
            {shownGroups.map(group =>
              group.label === undefined || group.label === '' ? (
                group.options.map(renderOption)
              ) : (
                <ListBoxSection key={group.label}>
                  <Header className={optionGroupLabelClass}>
                    {group.label}
                  </Header>
                  {group.options.map(renderOption)}
                </ListBoxSection>
              ),
            )}
          </ListBox>
        </Popover>
      </FieldFrame>
    </ComboBox>
  );
}
