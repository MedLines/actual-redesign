import { useTranslation } from 'react-i18next';

import type { ProviderGuide } from '../useProviderGuides';

import {
  FileButton,
  Inline,
  PasswordField,
  Stack,
  Text,
  TextField,
  TextLink,
} from '@/design-system';
import { useSampleValue } from '@/features/shared';

type ProviderKeyFieldsProps = {
  guide: ProviderGuide;
  values: Record<string, string>;
  hasError: boolean;
  onChange: (values: Record<string, string>) => void;
};

/** The keys of a service. They go to the server and are kept nowhere else. */
export function ProviderKeyFields({
  guide,
  values,
  hasError,
  onChange,
}: ProviderKeyFieldsProps) {
  const { t } = useTranslation();
  const isLocked = useSampleValue('key') !== null;
  const redirectAddress = new URL(
    '/enablebanking/auth_callback',
    window.location.origin,
  ).href;
  return (
    <Stack gap={16}>
      <Text as="p" tone="mid">
        <TextLink href={guide.url} isExternal>
          {t('Where to get the keys')}
        </TextLink>
      </Text>
      {guide.keys.map(({ id, label, kind }, index) => {
        const value = values[id] ?? '';
        const change = (next: string) => onChange({ ...values, [id]: next });
        if (kind === 'file') {
          return (
            <Inline key={id} justify="between">
              <Text weight="medium">{label}</Text>
              <FileButton
                accepts={['.pem', '.key']}
                size="small"
                isDisabled={isLocked}
                onChoose={async file => change(await file.text())}
              >
                {value ? t('Choose another file') : t('Choose a .pem file')}
              </FileButton>
            </Inline>
          );
        }
        return kind === 'secret' ? (
          <PasswordField
            key={id}
            label={label}
            purpose="new"
            value={value}
            isDisabled={isLocked}
            onChange={change}
            autoFocus={index === 0}
          />
        ) : (
          <TextField
            key={id}
            label={label}
            value={value}
            isDisabled={isLocked}
            onChange={change}
            autoFocus={index === 0}
          />
        );
      })}
      {guide.id === 'enableBanking' && (
        <Stack gap={4}>
          <Text size="small" tone="mid">
            {t('Redirect address to allow there')}
          </Text>
          <Text>{redirectAddress}</Text>
        </Stack>
      )}
      {hasError && (
        <Text as="p" tone="negative">
          {t('The keys were not saved. Check them and try again.')}
        </Text>
      )}
    </Stack>
  );
}
