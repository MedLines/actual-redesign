import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { NewAccountFields } from './NewAccountFields';
import {
  type LinkChoices,
  NEW_OFF_BUDGET,
  NEW_ON_BUDGET,
} from './useLinkChoices';

import type { ExternalAccount } from '@/data';
import { ListItem, media, Select, theme, useIsPhone } from '@/design-system';

type ExternalAccountRowProps = {
  external: ExternalAccount;
  options: { id: string; label: string }[];
  choices: LinkChoices;
};

const { space } = theme;
const belowClass = css({
  display: 'grid',
  gap: space[12],
  padding: `0 ${space[20]} ${space[12]}`,
  [media.phone]: { paddingInline: space[16] },
});

/** One account at the bank, and the account here that gets its transactions. */
export function ExternalAccountRow({
  external,
  options,
  choices,
}: ExternalAccountRowProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const { name, bankName, mask, balance } = external;
  const target = choices.targetOf(external);
  const isNew = target === NEW_ON_BUDGET || target === NEW_OFF_BUDGET;
  const select = (
    <Select
      look={isPhone ? 'box' : 'quiet'}
      label={t('Account for {{name}}', { name })}
      isLabelHidden
      value={target}
      options={options}
      onChange={next => choices.choose(external, next)}
    />
  );
  return (
    <>
      <ListItem
        name={name}
        detail={
          mask
            ? t('{{bank}}, ending in {{mask}}', { bank: bankName, mask })
            : bankName
        }
        amount={balance}
        end={!isPhone && select}
      />
      {(isPhone || isNew) && (
        <li className={belowClass}>
          {isPhone && select}
          {isNew && (
            <NewAccountFields
              value={choices.startOf(external)}
              onChange={start => choices.setStart(external, start)}
            />
          )}
        </li>
      )}
    </>
  );
}
