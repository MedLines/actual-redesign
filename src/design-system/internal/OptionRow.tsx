import { Text } from 'react-aria-components';

import { css } from '@emotion/css';

import { CategoryIcon } from '../primitives/CategoryIcon';
import { Icon, type IconName } from '../primitives/Icon';
import type { Hue } from '../theme';

import { truncate } from './styles';

/** One thing to choose in a dropdown. */
export type Option<Id extends string = string> = {
  id: Id;
  label: string;
  /** After the name, such as what is left in a category. */
  detail?: string;
  /** The round picture of a category or payee. */
  picture?: { hue: Hue; icon?: IconName };
  isDisabled?: boolean;
};

export type OptionGroup<Id extends string = string> = {
  /** Leave it out for what stands above the groups, such as `All`. */
  label?: string;
  options: readonly Option<Id>[];
};

const labelClass = css({ ...truncate, flex: 1 });
const detailClass = css({ flex: 'none', opacity: 0.68 });

export function OptionRow({
  option,
  isSelected,
}: {
  option: Option;
  isSelected: boolean;
}) {
  return (
    <>
      {option.picture && (
        <CategoryIcon {...option.picture} name={option.label} size={24} />
      )}
      <Text slot="label" className={labelClass}>
        {option.label}
      </Text>
      {option.detail !== undefined && (
        <span className={detailClass}>{option.detail}</span>
      )}
      {isSelected && <Icon name="check" size={16} />}
    </>
  );
}
