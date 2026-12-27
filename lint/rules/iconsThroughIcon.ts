import { defineRule } from '@oxlint/plugins';

import { isTestOrStory, projectPath } from '../paths.ts';

const iconPackage =
  /lucide|react-icons|heroicons|phosphor|tabler|fontawesome|react-feather|@mui\/icons|\.svg(?:\?\w+)?$/;

export const iconsThroughIcon = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'Every icon has a name and comes from Icon.' },
  },
  create(context) {
    const path = projectPath(context);
    if (!path.startsWith('src/') || isTestOrStory(path)) return {};
    const isDesignSystem = path.startsWith('src/design-system/');
    return {
      ImportDeclaration(node) {
        if (iconPackage.test(node.source.value)) {
          context.report({
            node,
            message:
              'Icons come from Icon by name. A new one is a path in design-system/internal/iconPaths.ts.',
          });
        }
      },
      JSXOpeningElement(node) {
        if (
          !isDesignSystem &&
          node.name.type === 'JSXIdentifier' &&
          node.name.name === 'svg'
        ) {
          context.report({
            node: node.name,
            message:
              'A screen draws nothing itself. Use Icon with a name from `iconNames`, or one of the charts in the design system.',
          });
        }
      },
    };
  },
});
