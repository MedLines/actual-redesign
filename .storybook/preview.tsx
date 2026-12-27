import { useEffect, type ReactNode } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';

import type { Preview } from '@storybook/react-vite';
import i18next from 'i18next';

import { FormatProvider } from '@/design-system/primitives/FormatProvider';
import { themeNames, type ThemeName } from '@/design-system/theme';
import { getCurrency } from '@/lib/currencies';
import { defaultMoneyFormat } from '@/lib/money';
import '@/styles/index.css';

const i18n = i18next.createInstance();
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: {},
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});

const dollars = { ...defaultMoneyFormat, currency: getCurrency('USD') };

type StageProps = {
  theme: ThemeName;
  hidesAmounts: boolean;
  children: ReactNode;
};

function Stage({ theme, hidesAmounts, children }: StageProps) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <I18nextProvider i18n={i18n}>
      <FormatProvider money={dollars} hidesAmounts={hidesAmounts}>
        {children}
      </FormatProvider>
    </I18nextProvider>
  );
}

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    options: {
      storySort: {
        order: ['Start here', 'Primitives', 'Composed'],
      },
    },
    a11y: { test: 'error' },
    viewport: {
      options: {
        phone: {
          name: 'Phone',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: { icon: 'mirror', items: [...themeNames], dynamicTitle: true },
    },
    amounts: {
      description: 'Amounts',
      toolbar: { icon: 'eye', items: ['shown', 'hidden'], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'light', amounts: 'shown' },
  decorators: [
    (Story, { globals }) => (
      <Stage
        theme={globals.theme as ThemeName}
        hidesAmounts={globals.amounts === 'hidden'}
      >
        <Story />
      </Stage>
    ),
  ],
};

export default preview;
