import type { ComponentProps } from 'react';

import type { Autocomplete } from '@/design-system';

type AutocompleteProps = ComponentProps<typeof Autocomplete>;

export type OptionGroups = AutocompleteProps['groups'];

/** A form field that holds the id of one thing. Clearing its text gives `null`. */
export type PickerProps = Omit<AutocompleteProps, 'groups' | 'onCreate'>;
