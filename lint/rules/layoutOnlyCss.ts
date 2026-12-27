import { defineRule, type ESTree } from '@oxlint/plugins';

import { declarationsOf, emotionCall, objectsIn } from '../css.ts';
import { isScreen, projectPath } from '../paths.ts';

/** What a screen may say about its boxes. Everything else is how things look, which is the work of a part. */
const layoutProperty =
  /^(?:display|position|inset\w*|top|right|bottom|left|zIndex|order|flex\w*|grid\w*|gap|rowGap|columnGap|align\w+|justify\w+|place\w+|margin\w*|padding\w*|width|height|minWidth|minHeight|maxWidth|maxHeight|aspectRatio|overflow\w*|scrollMargin\w*|scrollPadding\w*|contain\w*|contentVisibility|visibility|boxSizing|float|clear|pointerEvents)$/;

const paintingMessage = (name: string) =>
  `A screen sets layout only, and \`${name}\` is how something looks. Use a part or a prop from '@/design-system' for it, such as the \`tone\` of Text or a Card. If no part fits, see "When a part is missing" in AGENTS.md.`;

export const layoutOnlyCss = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'Screens use Emotion for layout, parts for looks.' },
  },
  create(context) {
    if (!isScreen(projectPath(context))) return {};
    const check = (value: ESTree.Expression) => {
      for (const object of objectsIn(value)) {
        for (const { name, node } of declarationsOf(object)) {
          if (!layoutProperty.test(name)) {
            context.report({ node, message: paintingMessage(name) });
          }
        }
      }
    };
    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        if (/\.(?:css|scss)$/.test(source) && !source.includes('styles/')) {
          context.report({
            node,
            message:
              'A screen has no style sheet of its own. Lay out with css() from Emotion, and take the look from parts.',
          });
        }
        if (!source.startsWith('@emotion/')) return;
        for (const specifier of node.specifiers) {
          const isCss =
            source === '@emotion/css' &&
            specifier.type === 'ImportSpecifier' &&
            specifier.imported.type === 'Identifier' &&
            ['css', 'cx'].includes(specifier.imported.name);
          if (!isCss) {
            context.report({
              node: specifier,
              message:
                "A screen takes only `css` and `cx` from '@emotion/css', for layout. Movement and global styles belong to the design system.",
            });
          }
        }
      },
      CallExpression(node) {
        if (emotionCall(node) !== 'css') return;
        for (const argument of node.arguments) {
          if (argument.type !== 'SpreadElement') check(argument);
        }
      },
      TaggedTemplateExpression(node) {
        if (node.tag.type === 'Identifier' && node.tag.name === 'css') {
          context.report({
            node,
            message:
              'Write css({ … }) with an object, so the names of its properties are checked.',
          });
        }
      },
      JSXAttribute(node) {
        if (
          node.name.name === 'style' &&
          node.value?.type === 'JSXExpressionContainer' &&
          node.value.expression.type !== 'JSXEmptyExpression'
        ) {
          check(node.value.expression);
        }
      },
    };
  },
});
