import type { Meta, StoryObj } from '@storybook/react-vite';

import { CategoryIcon } from '../primitives/CategoryIcon';

import { StepList } from './StepList';

const meta = {
  title: 'Composed/Cards and lists/StepList',
  component: StepList,
} satisfies Meta<typeof StepList>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    steps: [
      { id: 'open', content: 'Open YNAB in your browser.' },
      {
        id: 'export',
        content: 'Press the name of your budget, then Export Budget.',
      },
      { id: 'drop', content: 'Drop the file here.' },
    ],
  },
};
/** What a rule does, one thing after the other. */
export const WithPictures: Story = {
  args: {
    steps: [
      {
        id: 'if',
        content: 'If the payee is Lidl',
        picture: <CategoryIcon hue="gray" icon="search" />,
      },
      {
        id: 'then',
        content: 'Set the category to Groceries',
        picture: <CategoryIcon hue="leaf" icon="basket" />,
      },
    ],
  },
};
