import { useTranslation } from 'react-i18next';

import { FlushRows } from '../FlushRows';
import { useProviderGuides } from '../useProviderGuides';

import { useBankProviders } from '@/data';
import {
  Button,
  Card,
  CardHeader,
  IconButton,
  Menu,
  MenuItem,
  SettingRow,
  SkeletonRows,
} from '@/design-system';
import { useDialog } from '@/navigation';

/** The services that reach the banks, and which of them have their keys. */
export function ProvidersCard() {
  const { t } = useTranslation();
  const guides = useProviderGuides();
  const { data: providers } = useBankProviders();
  const keys = useDialog('provider-keys');
  const removeKeys = useDialog('remove-provider-keys');
  return (
    <Card isStretched>
      <CardHeader look="plain" title={t('Providers')} />
      <FlushRows>
        {!providers && <SkeletonRows label={t('Loading the providers')} />}
        {providers &&
          Object.values(guides).map(({ id: provider, name, region }) => {
            const configured = providers.some(
              status => status.provider === provider && status.configured,
            );
            return (
              <SettingRow
                key={provider}
                label={name}
                description={configured ? t('Connected') : region}
              >
                {configured ? (
                  <Menu
                    label={name}
                    align="end"
                    trigger={
                      <IconButton
                        icon="more"
                        label={t('Options for {{name}}', { name })}
                        size="row"
                        look="quiet"
                      />
                    }
                  >
                    <MenuItem icon="pencil" onPress={() => keys.open(provider)}>
                      {t('Edit keys')}
                    </MenuItem>
                    <MenuItem
                      icon="trash"
                      onPress={() => removeKeys.open(provider)}
                    >
                      {t('Remove keys')}
                    </MenuItem>
                  </Menu>
                ) : (
                  <Button size="small" onPress={() => keys.open(provider)}>
                    {t('Set up')}
                  </Button>
                )}
              </SettingRow>
            );
          })}
      </FlushRows>
    </Card>
  );
}
