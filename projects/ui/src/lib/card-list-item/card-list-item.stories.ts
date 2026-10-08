import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';

import { CardListItemComponent } from './card-list-item.component';

interface CardListItemStoryArgs {
  label: string;
  clickable: boolean;
  showArrow: boolean;
  favoriteEnabled: boolean;
  favorite: boolean;
  disabled: boolean;
  itemClick: () => void;
  favoriteChange: (favorite: boolean) => void;
}

const meta: Meta<CardListItemStoryArgs> = {
  title: 'Components/Card List Item',
  component: CardListItemComponent,
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    clickable: { control: 'boolean' },
    showArrow: { control: 'boolean' },
    favoriteEnabled: { control: 'boolean' },
    favorite: { control: 'boolean' },
    disabled: { control: 'boolean' },
    itemClick: { action: 'itemClick' },
    favoriteChange: { action: 'favoriteChange' },
  },
  args: {
    label: 'Composição de Serviços',
    clickable: true,
    showArrow: true,
    favoriteEnabled: true,
    favorite: false,
    disabled: false,
    itemClick: fn(),
    favoriteChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="width: min(100%, 560px); padding: 8px; border: 1px solid #e2e6ec; border-radius: 8px; background: #fff;">
        <drx-card-list-item
          [label]="label"
          [clickable]="clickable"
          [showArrow]="showArrow"
          [favoriteEnabled]="favoriteEnabled"
          [favorite]="favorite"
          [disabled]="disabled"
          (itemClick)="itemClick()"
          (favoriteChange)="favoriteChange($event)"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<CardListItemStoryArgs>;

export const Default: Story = {};
export const Favorite: Story = { args: { favorite: true } };
export const WithoutFavorite: Story = { args: { favoriteEnabled: false } };
export const Static: Story = {
  args: { clickable: false, showArrow: false, favoriteEnabled: false },
};
export const Disabled: Story = { args: { disabled: true } };
