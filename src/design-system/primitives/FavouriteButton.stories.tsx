import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { FavouriteButton } from './FavouriteButton';

const meta = {
  title: 'Primitives/Rows and tables/FavouriteButton',
  component: FavouriteButton,
} satisfies Meta<typeof FavouriteButton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { name: 'Lidl', isSelected: true, onChange: () => undefined },
  render: function Default(args) {
    const [isSelected, setIsSelected] = useState(args.isSelected);
    return (
      <FavouriteButton
        {...args}
        isSelected={isSelected}
        onChange={setIsSelected}
      />
    );
  },
};
