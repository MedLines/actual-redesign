import type { Meta, StoryObj } from '@storybook/react-vite';

import { FileButton } from './FileButton';

const meta = {
  title: 'Primitives/Actions/FileButton',
  component: FileButton,
  args: { children: '', accepts: [], onChoose: () => undefined },
} satisfies Meta<typeof FileButton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'Choose file',
    accepts: ['.csv', '.ofx'],
    onChoose: () => undefined,
  },
};
export const Main: Story = { args: { ...Default.args, variant: 'main' } };
