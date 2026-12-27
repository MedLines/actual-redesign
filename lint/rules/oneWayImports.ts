import { defineRule, type ESTree } from '@oxlint/plugins';

import { isTestOrStory, projectPath, resolveImport } from '../paths.ts';

const allowed: Record<string, readonly string[]> = {
  lib: ['lib'],
  data: ['lib', 'data'],
  'design-system': ['lib', 'design-system'],
  navigation: ['lib', 'navigation'],
  features: ['lib', 'data', 'design-system', 'navigation', 'features'],
};

/** `src/features/budget/BudgetPage` is in `features`, area `budget`. */
function placeOf(path: string) {
  const [, layer = '', area = ''] = path.split('/');
  return { layer, area };
}

function problemOf(from: string, to: string): string | null {
  const here = placeOf(from);
  const there = placeOf(to);
  const isInside = here.layer === there.layer;

  const layers = allowed[here.layer];
  if (layers && !layers.includes(there.layer)) {
    return `src/${here.layer} cannot import from src/${there.layer}. Imports go lib → data, design-system and navigation → features → app. Pass what you need as a prop, or move it down a layer.`;
  }
  if (there.layer === 'data' && !isInside) {
    if (/^src\/data\/(?:actual|sample)(?:\/|$)/.test(to)) {
      return here.layer === 'app'
        ? null
        : "Only src/app chooses where budget data comes from. Use the hooks from '@/data'.";
    }
    if (to !== 'src/data' && to !== 'src/data/index') {
      return "Import from '@/data'. Its insides can change when another source of data is connected.";
    }
  }
  if (there.layer === 'design-system' && !isInside) {
    if (to !== 'src/design-system' && to !== 'src/design-system/index') {
      return "Import parts from '@/design-system'. If one is missing there, it is not for screens: see INDEX.md for the part that is.";
    }
  }
  if (there.layer === 'features') {
    const isOtherArea = !isInside || here.area !== there.area;
    if (isOtherArea && !/^src\/features\/[^/]+(?:\/index)?$/.test(to)) {
      return `Import from '@/features/${there.area}'. Another feature is used only through its index.ts.`;
    }
  }
  if (isInside && here.layer === 'design-system') {
    const isLow = here.area === 'primitives' || here.area === 'internal';
    if (isLow && there.area === 'composed') {
      return 'A primitive cannot import a composed part. Take that piece as a prop, or move this part to composed/.';
    }
    if (to === 'src/design-system' || to === 'src/design-system/index') {
      return "Inside the design system import a part from its own file, './Button' or '../primitives/Button'.";
    }
  }
  return null;
}

const isForeignToNavigation = (from: string, name: string) =>
  from.startsWith('src/navigation/') &&
  !/^react(?:-router(?:-dom)?)?$/.test(name);

export const oneWayImports = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'Keeps every layer to the ones below it.' },
  },
  create(context) {
    const from = projectPath(context);
    if (!from.startsWith('src/') || isTestOrStory(from)) return {};
    const check = (source: ESTree.StringLiteral | null) => {
      const to = source && resolveImport(from, source.value);
      if (source && to === null && isForeignToNavigation(from, source.value)) {
        context.report({
          node: source,
          message:
            'src/navigation uses only react and react-router. Other work belongs in src/lib or in a feature.',
        });
      }
      const message = to?.startsWith('src/') && problemOf(from, to);
      if (source && message) context.report({ node: source, message });
    };
    return {
      ImportDeclaration: node => check(node.source),
      ExportNamedDeclaration: node => check(node.source),
      ExportAllDeclaration: node => check(node.source),
      ImportExpression(node) {
        if (
          node.source.type === 'Literal' &&
          typeof node.source.value === 'string'
        ) {
          check(node.source as ESTree.StringLiteral);
        }
      },
    };
  },
});
