import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';
import { Heading } from '../primitives/Heading';
import { Text } from '../primitives/Text';

import { Arrival } from './Arrival';

const meta = {
  title: 'Composed/Page/Arrival',
  component: Arrival,
  args: {
    children: (
      <>
        <Heading level={1}>Welcome</Heading>
        <Text>Your finances, made simple.</Text>
        <Button variant="main">Start</Button>
      </>
    ),
  },
} satisfies Meta<typeof Arrival>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
