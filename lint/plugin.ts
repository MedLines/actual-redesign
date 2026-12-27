import type { Plugin } from '@oxlint/plugins';

import { iconsThroughIcon } from './rules/iconsThroughIcon.ts';
import { layoutOnlyCss } from './rules/layoutOnlyCss.ts';
import { mainActionLast } from './rules/mainActionLast.ts';
import { noRawElements } from './rules/noRawElements.ts';
import { noRawValues } from './rules/noRawValues.ts';
import { noRepainting } from './rules/noRepainting.ts';
import { noUntranslatedText } from './rules/noUntranslatedText.ts';
import { oneWayImports } from './rules/oneWayImports.ts';

/** The rules of this project that no package has. Each message says what to do instead. */
const plugin: Plugin = {
  meta: { name: 'design' },
  rules: {
    'icons-through-icon': iconsThroughIcon,
    'layout-only-css': layoutOnlyCss,
    'main-action-last': mainActionLast,
    'no-raw-elements': noRawElements,
    'no-raw-values': noRawValues,
    'no-repainting': noRepainting,
    'no-untranslated-text': noUntranslatedText,
    'one-way-imports': oneWayImports,
  },
};

export default plugin;
