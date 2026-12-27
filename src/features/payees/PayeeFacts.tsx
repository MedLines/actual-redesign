import { useTranslation } from 'react-i18next';

import type { PayeeChanges } from './usePayeeChanges';
import type { PayeeWithTotals } from './usePayeeTotals';

import { useCategoryGroups, useIsReadOnly, usePreferences } from '@/data';
import { FavouriteButton, Facts, Stack, Switch, Text } from '@/design-system';

type PayeeFactsProps = {
  payee: PayeeWithTotals;
  changes: PayeeChanges;
  /** The list of a phone has no star, so the panel shows it. */
  isInPanel: boolean;
};

export function PayeeFacts({ payee, changes, isInPanel }: PayeeFactsProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { data: groups = [] } = useCategoryGroups();
  const { data: preferences } = usePreferences();
  const isLearningOff = preferences?.['learn-categories'] === 'false';
  const isLearning = payee.learn_categories && !isLearningOff;
  const category = groups
    .flatMap(group => group.categories)
    .find(({ id }) => id === payee.usualCategory);

  return (
    <Stack gap={0}>
      <Facts
        fraction="hide"
        facts={[
          ...(payee.count > 0
            ? [
                {
                  id: 'usual-payment',
                  label: t('Usual payment'),
                  value: Math.round(Math.abs(payee.total) / payee.count),
                },
              ]
            : []),
          {
            id: 'usual-category',
            label: t('Usual category'),
            value: (
              <Text weight="medium" wrap="truncate">
                {category?.name ?? t('None yet')}
              </Text>
            ),
          },
          {
            id: 'learning',
            label: t('Remember its category'),
            value: isReadOnly ? (
              <Text weight="medium">{isLearning ? t('On') : t('Off')}</Text>
            ) : (
              <Switch
                label={t('Remember its category')}
                isSelected={isLearning}
                isDisabled={isLearningOff}
                onChange={isOn => void changes.setLearning([payee], isOn)}
              />
            ),
          },
          ...(isInPanel
            ? [
                {
                  id: 'favorite',
                  label: t('Favorite'),
                  value: isReadOnly ? (
                    <Text weight="medium">
                      {payee.favorite ? t('Yes') : t('No')}
                    </Text>
                  ) : (
                    <FavouriteButton
                      name={payee.name}
                      isSelected={payee.favorite}
                      onChange={isOn => void changes.setFavorite([payee], isOn)}
                    />
                  ),
                },
              ]
            : []),
        ]}
      />
      {isLearningOff && (
        <Text as="p" size="small" tone="soft">
          {t('Remembering categories is turned off for every payee.')}
        </Text>
      )}
    </Stack>
  );
}
