import { defineRule, type ESTree } from '@oxlint/plugins';

import { declarationsOf, emotionCall, fixedText, objectsIn } from '../css.ts';
import { isTestOrStory, projectPath } from '../paths.ts';

const color =
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(|\b(?:white|black|red|green|blue|gray|grey|orange|yellow|purple|pink|brown|silver|gold|navy|teal)\b/i;
const length = /-?\d*\.?\d+(?:px|rem|em|pt)\b/g;
const time = /\d*\.?\d+m?s\b|cubic-bezier\(|\bease(?:-in|-out|-in-out)?\b/;

const lengthsOf = (text: string) =>
  (text.match(length) ?? []).filter(found => !/^-?[01]px$/.test(found));

/** `0 4px 12px` lifts something. `0 0 0 2px` is a ring, and `inset 0 -1px 0` a line. */
const hasBlur = (text: string) =>
  text.split(',').some(layer => {
    const [, , blur = '0'] = layer.replace('inset', '').trim().split(/\s+/);
    return /^[1-9]/.test(blur);
  });

type Check = {
  properties: RegExp;
  isRaw: (text: string) => boolean;
  instead: string;
};

/** Hairlines of 1px and zero are not on a scale, so they pass. */
const checks: Check[] = [
  {
    properties: /^(?:padding|margin|gap|rowGap|columnGap|scrollMargin)\w*$/,
    isRaw: text => lengthsOf(text).length > 0 || /^-?[2-9]\d*$/.test(text),
    instead: 'theme.space, for example `theme.space[12]`',
  },
  {
    properties: /^fontSize$/,
    isRaw: text => /\d/.test(text),
    instead: 'theme.text: small, body, title or display',
  },
  {
    properties: /^fontWeight$/,
    isRaw: text => /^(?:\d+|bold|bolder|lighter)$/.test(text),
    instead: 'theme.weight: regular or medium',
  },
  {
    properties: /^border\w*Radius$/,
    isRaw: text => lengthsOf(text).length > 0 || /^[1-9]\d*$/.test(text),
    instead: 'theme.corner, named after what it rounds',
  },
  {
    properties: /^boxShadow$/,
    isRaw: hasBlur,
    instead: 'theme.shadow, named after what it lifts',
  },
  {
    properties: /^(?:transition|animation)\w*$/,
    isRaw: text => time.test(text),
    instead: 'the movements in design-system/motion.ts',
  },
];

function problemWith(name: string, text: string): string | null {
  if (/!important/.test(text)) {
    return 'Do not use !important. Give the part a prop for this look, or select more exactly.';
  }
  if (!/^(?:content|grid\w*|animationName)$/.test(name) && color.test(text)) {
    return `\`${name}\` has a raw colour. Use theme.color or theme.hue, which also hold in the dark themes.`;
  }
  const check = checks.find(({ properties }) => properties.test(name));
  return check?.isRaw(text)
    ? `\`${name}\` has a raw value. Use ${check.instead}.`
    : null;
}

export const noRawValues = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'Every value of the design comes from the theme.' },
  },
  create(context) {
    const path = projectPath(context);
    if (path === 'src/design-system/theme.ts' || isTestOrStory(path)) return {};

    const checked = new Set<ESTree.Node>();
    const check = (object: ESTree.ObjectExpression) => {
      for (const { name, value, node } of declarationsOf(object)) {
        if (checked.has(node)) continue;
        checked.add(node);
        for (const text of fixedText(value)) {
          const message = problemWith(name, text);
          if (message !== null) {
            context.report({ node: value, message });
            break;
          }
        }
      }
    };
    // Styles that several parts share stand in a constant before css() gets them.
    const isStyleFile = /^src\/design-system\/.+\.tsx?$/.test(path);
    return {
      CallExpression(node) {
        if (emotionCall(node) === null) return;
        for (const argument of node.arguments) {
          if (argument.type === 'SpreadElement') continue;
          objectsIn(argument).forEach(check);
        }
      },
      JSXAttribute(node) {
        const isPaint = ['fill', 'stroke', 'color'].includes(
          String(node.name.name),
        );
        if (isPaint && node.value?.type === 'Literal') {
          const text = String(node.value.value);
          if (color.test(text)) {
            context.report({
              node,
              message: `\`${String(node.name.name)}\` has a raw colour. Use theme.color, theme.hue or currentColor.`,
            });
          }
        }
        if (
          node.name.name === 'style' &&
          node.value?.type === 'JSXExpressionContainer' &&
          node.value.expression.type !== 'JSXEmptyExpression'
        ) {
          objectsIn(node.value.expression).forEach(check);
        }
      },
      'VariableDeclarator[init]'(node: ESTree.VariableDeclarator) {
        if (isStyleFile && node.init) objectsIn(node.init).forEach(check);
      },
    };
  },
});
