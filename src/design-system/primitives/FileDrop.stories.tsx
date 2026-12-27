import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { FileDrop } from './FileDrop';
import { TextLink } from './TextLink';

const meta = {
  title: 'Primitives/Fields/FileDrop',
  component: FileDrop,
} satisfies Meta<typeof FileDrop>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Drop a file from your bank',
    detail: 'CSV, OFX, QFX, QIF or CAMT',
    accepts: ['.csv', '.ofx', '.qfx', '.qif', '.xml'],
    chooseLabel: 'Choose file',
    onChoose: () => undefined,
    action: <Button>Use a sample file</Button>,
    children: <TextLink>Link your bank instead</TextLink>,
  },
};
