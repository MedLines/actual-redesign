import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCountries } from './useCountries';
import type { LinkFlow } from './useLinkFlow';

import {
  CategoryIcon,
  EmptyState,
  Icon,
  ItemList,
  ListItem,
  SearchField,
  Select,
  SkeletonRows,
} from '@/design-system';

/** The country, then the banks there. */
export function BankStep({ flow }: { flow: LinkFlow }) {
  const { t } = useTranslation();
  const countries = useCountries();
  const [search, setSearch] = useState('');
  const { country, setCountry, banks, chooseBank, guide } = flow;
  const found = banks.data?.filter(({ name }) =>
    name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );
  return (
    <>
      <Select
        label={t('Country')}
        placeholder={t('Choose your country')}
        value={country}
        options={countries}
        onChange={setCountry}
      />
      {country !== null && (
        <SearchField
          look="card"
          isFullWidth
          label={t('Find your bank')}
          value={search}
          onChange={setSearch}
        />
      )}
      {country !== null && banks.isPending && (
        <SkeletonRows label={t('Loading the banks')} />
      )}
      {banks.isError && (
        <EmptyState icon="bank">
          {t('The banks could not be loaded. Check the keys of {{name}}.', {
            name: guide?.name,
          })}
        </EmptyState>
      )}
      {found?.length === 0 && (
        <EmptyState icon="bank">
          {t('No bank matches. You can still import its files.')}
        </EmptyState>
      )}
      {found && found.length > 0 && (
        <ItemList label={t('Banks')}>
          {found.map(bank => (
            <ListItem
              key={bank.id}
              picture={
                <CategoryIcon
                  hue={guide?.hue ?? 'gray'}
                  name={bank.name}
                  size={32}
                />
              }
              name={bank.name}
              end={<Icon name="chevron-right" size={16} />}
              onPress={() => chooseBank(bank)}
            />
          ))}
        </ItemList>
      )}
    </>
  );
}
