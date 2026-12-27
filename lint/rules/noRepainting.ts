import { defineRule } from '@oxlint/plugins';

import { isTestOrStory, projectPath, resolveImport } from '../paths.ts';

const isLook = (name: unknown): name is string =>
  typeof name === 'string' && /^(?:style|className|\w+ClassName)$/.test(name);

export const noRepainting = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'Parts keep the look they were given.' },
  },
  create(context) {
    const path = projectPath(context);
    if (!path.startsWith('src/') || isTestOrStory(path)) return {};
    const isDesignSystem = path.startsWith('src/design-system/');
    const parts = new Set<string>();
    return {
      ImportDeclaration(node) {
        const source = resolveImport(path, node.source.value);
        if (!source?.startsWith('src/design-system')) return;
        for (const specifier of node.specifiers)
          parts.add(specifier.local.name);
      },
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier') return;
        const part = node.name.name;
        if (!parts.has(part)) return;
        for (const attribute of node.attributes) {
          if (attribute.type !== 'JSXAttribute') continue;
          const { name } = attribute.name;
          if (isLook(name)) {
            context.report({
              node: attribute,
              message: `<${part}> takes no \`${name}\`. Choose one of its props, and place it with a Stack, Inline or Grid around it.`,
            });
          }
        }
      },
      TSPropertySignature(node) {
        if (!isDesignSystem || node.key.type !== 'Identifier') return;
        if (isLook(node.key.name)) {
          context.report({
            node,
            message: `A part has no \`${node.key.name}\` prop, because anyone could then repaint it. Add a value to one of its unions instead.`,
          });
        }
      },
    };
  },
});
