import type { ESTree } from '@oxlint/plugins';

const emotionFunctions = new Set(['css', 'keyframes', 'cx', 'injectGlobal']);

/** The name of the Emotion function that a call uses, if it is one. */
export function emotionCall(node: ESTree.CallExpression): string | null {
  return node.callee.type === 'Identifier' &&
    emotionFunctions.has(node.callee.name)
    ? node.callee.name
    : null;
}

function nameOfKey(
  property: Exclude<ESTree.ObjectPropertyKind, ESTree.SpreadElement>,
): string | null {
  const { key } = property;
  if (key.type === 'Identifier' && !property.computed) return key.name;
  if (key.type === 'Literal') return String(key.value);
  return null;
}

type Declaration = {
  name: string;
  value: ESTree.Expression;
  node: ESTree.Node;
};

/** Every property and its value in an object of styles, also inside `&:hover` and media queries. */
export function declarationsOf(object: ESTree.ObjectExpression): Declaration[] {
  return object.properties.flatMap((property): Declaration[] => {
    if (property.type === 'SpreadElement') {
      return objectsIn(property.argument).flatMap(declarationsOf);
    }
    const value = property.value as ESTree.Expression;
    const nested = objectsIn(value);
    if (nested.length > 0) return nested.flatMap(declarationsOf);
    const name = nameOfKey(property);
    return name === null ? [] : [{ name, value, node: property }];
  });
}

/** The objects an expression can turn out to be: itself, or either side of a condition. */
export function objectsIn(node: ESTree.Expression): ESTree.ObjectExpression[] {
  switch (node.type) {
    case 'ObjectExpression':
      return [node];
    case 'ConditionalExpression':
      return [...objectsIn(node.consequent), ...objectsIn(node.alternate)];
    case 'LogicalExpression':
      return [...objectsIn(node.left), ...objectsIn(node.right)];
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'ParenthesizedExpression':
      return objectsIn(node.expression);
    default:
      return [];
  }
}

/** The fixed text in a value: a string, the text around `${…}`, or a number. */
export function fixedText(node: ESTree.Expression): string[] {
  switch (node.type) {
    case 'Literal':
      return typeof node.value === 'string' || typeof node.value === 'number'
        ? [String(node.value)]
        : [];
    case 'TemplateLiteral':
      // The mark keeps `0 ${space[16]}` from reading as one word.
      return [node.quasis.map(part => part.value.raw).join('§')];
    case 'ConditionalExpression':
      return [...fixedText(node.consequent), ...fixedText(node.alternate)];
    case 'LogicalExpression':
      return [...fixedText(node.left), ...fixedText(node.right)];
    default:
      return [];
  }
}
