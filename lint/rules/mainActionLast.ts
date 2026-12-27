import { defineRule } from '@oxlint/plugins';

import { isTestOrStory, projectPath } from '../paths.ts';

const isMain = (code: string) =>
  /\bvariant=(?:"main"|\{[^}]*'main'[^}]*\})/.test(code);
const isButton = (code: string) => /<\w*Button\b/.test(code);
const message =
  'The main button is the last one of its row, where it leads on. Back, Cancel and Delete stand before it.';

/** Checks a row of buttons that is handed on as one piece: `<>…</>`. */
export const mainActionLast = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'In a row of buttons the main one is the last.' },
  },
  create(context) {
    const path = projectPath(context);
    if (!path.startsWith('src/') || isTestOrStory(path)) return {};
    return {
      JSXFragment(node) {
        const parts = node.children
          .filter(child => child.type !== 'JSXText' || child.value.trim())
          .map(child => ({
            child,
            code: context.sourceCode.getText(child),
          }));
        // A page can be a fragment as well, with a button deep inside a card.
        if (!parts.every(({ code }) => /^(?:<\w*Button\b|\{)/.test(code)))
          return;
        const buttons = parts.filter(({ code }) => isButton(code));
        for (const { child, code } of buttons.slice(0, -1)) {
          if (isMain(code)) context.report({ node: child, message });
        }
      },
    };
  },
});
