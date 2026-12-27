import { useTranslation } from 'react-i18next';

import type { LinkFlow } from './useLinkFlow';

import type { BankProviderStatus } from '@/data';
import { CategoryIcon, Icon, ItemList, ListItem, Text } from '@/design-system';

type ProviderStepProps = {
  flow: LinkFlow;
  providers: readonly BankProviderStatus[];
};

/** Which service reaches the bank. */
export function ProviderStep({ flow, providers }: ProviderStepProps) {
  const { t } = useTranslation();
  return (
    <ItemList label={t('Providers')}>
      {providers.map(({ provider, configured }) => {
        const { name, region, hue } = flow.guides[provider];
        return (
          <ListItem
            key={provider}
            picture={<CategoryIcon hue={hue} name={name} size={32} />}
            name={name}
            detail={region}
            state={
              !configured && (
                <Text size="small" tone="soft">
                  {t('Not set up')}
                </Text>
              )
            }
            end={<Icon name="chevron-right" size={16} />}
            onPress={() => flow.chooseProvider(provider)}
          />
        );
      })}
    </ItemList>
  );
}
