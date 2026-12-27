import { defineRule, type ESTree } from '@oxlint/plugins';

import { isTestOrStory, projectPath } from '../paths.ts';

/** Props that people read or hear. */
const textProps = new Set([
  'alt',
  'aria-description',
  'aria-label',
  'aria-roledescription',
  'aria-valuetext',
  'chooseLabel',
  'description',
  'detail',
  'error',
  'label',
  'placeholder',
  'text',
  'title',
  'totalLabel',
]);
const hasWords = (text: string) => /\p{L}{2,}/u.test(text);

/** The written text in an expression, without looking into calls such as `t('…')`. */
function wordsIn(node: ESTree.Node): ESTree.Node[] {
  switch (node.type) {
    case 'Literal':
      return typeof node.value === 'string' && hasWords(node.value)
        ? [node]
        : [];
    case 'TemplateLiteral':
      return node.quasis.some(part => hasWords(part.value.raw)) ? [node] : [];
    case 'JSXExpressionContainer':
      return wordsIn(node.expression);
    case 'ConditionalExpression':
      return [...wordsIn(node.consequent), ...wordsIn(node.alternate)];
    case 'LogicalExpression':
    case 'BinaryExpression':
      return node.type === 'BinaryExpression' && node.operator !== '+'
        ? []
        : [...wordsIn(node.left), ...wordsIn(node.right)];
    default:
      return [];
  }
}

const message =
  "People read this, so it goes through t() with the English sentence as its key: t('Add transaction'). Put values in with {{name}}, never by joining strings.";

export const noUntranslatedText = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'All text can be translated.' },
  },
  create(context) {
    const path = projectPath(context);
    if (
      !/^src\/(?:features|app|design-system)\//.test(path) ||
      isTestOrStory(path)
    ) {
      return {};
    }
    const report = (node: ESTree.Node) => context.report({ node, message });
    return {
      JSXText(node) {
        if (hasWords(node.value)) report(node);
      },
      JSXElement(node) {
        for (const child of node.children) {
          if (child.type === 'JSXExpressionContainer') {
            wordsIn(child).forEach(report);
          }
        }
      },
      JSXAttribute(node) {
        if (node.value && textProps.has(String(node.name.name))) {
          wordsIn(node.value).forEach(report);
        }
      },
      Property(node) {
        // A design system also has keys such as `text` for a size of text.
        if (path.startsWith('src/design-system/')) return;
        const name = node.key.type === 'Identifier' ? node.key.name : null;
        if (name !== null && textProps.has(name)) {
          wordsIn(node.value).forEach(report);
        }
      },
    };
  },
});
