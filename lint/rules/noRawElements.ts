import { defineRule } from '@oxlint/plugins';

import { isPrimitive, isTestOrStory, projectPath } from '../paths.ts';

const parts: Record<string, string> = {
  a: 'TextLink, or the `href` of Button and ListItem',
  button: 'Button, IconButton, or PlainButton around another part',
  dialog: 'Dialog, SidePanel or Popover',
  hr: 'Divider',
  input:
    'TextField, AmountField, DateField, SearchField, Checkbox or FileButton',
  kbd: 'Kbd',
  label: 'the `label` of the field itself, or Field',
  meter: 'CategoryBar',
  progress: 'CategoryBar or StepIndicator',
  select: 'Select or Autocomplete',
  table: 'Table',
  textarea: 'TextArea',
};

export const noRawElements = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'Controls and tables come from the design system.' },
  },
  create(context) {
    const path = projectPath(context);
    if (!path.startsWith('src/') || isPrimitive(path) || isTestOrStory(path)) {
      return {};
    }
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier') return;
        const part = parts[node.name.name];
        if (part !== undefined) {
          context.report({
            node: node.name,
            message: `Use ${part} from '@/design-system' in place of <${node.name.name}>. Only primitives draw raw controls.`,
          });
        }
      },
    };
  },
});
