import { Trans } from 'react-i18next';

import { designer } from './designer';

import { Text, TextLink } from '@/design-system';

/** Who designed the app, with a link to their site. */
export function DesignerLink({ size = 'small' }: { size?: 'small' | 'body' }) {
  return (
    <Text size={size} tone="mid">
      <Trans
        i18nKey="Designed by <site>{{name}}</site>"
        values={{ name: designer.name }}
        components={{
          site: (
            <TextLink href={designer.site} isExternal isAlone size={size}>
              {designer.name}
            </TextLink>
          ),
        }}
      />
    </Text>
  );
}
