import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';

import { CardListItemComponent } from '../card-list-item/card-list-item.component';
import { CardListComponent } from './card-list.component';

interface CardListEntry {
  id: number;
  label: string;
  favorite?: boolean;
  disabled?: boolean;
}

interface CardListStoryArgs {
  entries: readonly CardListEntry[];
  favoriteEnabled: boolean;
  itemClick: (entry: CardListEntry) => void;
  favoriteChange: (event: { entry: CardListEntry; favorite: boolean }) => void;
}

const entries: readonly CardListEntry[] = [
  { id: 1, label: 'Cadastro de CNO' },
  { id: 2, label: 'Cadastro de Mão de Obra', favorite: true },
  { id: 3, label: 'Cadastro de Obras' },
  { id: 4, label: 'Cadastro de Subcontratados' },
];

const meta: Meta<CardListStoryArgs> = {
  title: 'Components/Card List',
  component: CardListComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [CardListComponent, CardListItemComponent],
    }),
  ],
  argTypes: {
    entries: { control: 'object' },
    favoriteEnabled: { control: 'boolean' },
    itemClick: { action: 'itemClick' },
    favoriteChange: { action: 'favoriteChange' },
  },
  args: {
    entries,
    favoriteEnabled: true,
    itemClick: fn(),
    favoriteChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="width: min(100%, 620px); padding: 10px; border: 1px solid #e0e4eb; border-radius: 10px; background: #fff;">
        <drx-card-list>
          @for (entry of entries; track entry.id) {
            <drx-card-list-item
              [label]="entry.label"
              [clickable]="true"
              [showArrow]="true"
              [favoriteEnabled]="favoriteEnabled"
              [favorite]="entry.favorite ?? false"
              [disabled]="entry.disabled ?? false"
              (itemClick)="itemClick(entry)"
              (favoriteChange)="favoriteChange({ entry: entry, favorite: $event })"
            />
          }
        </drx-card-list>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<CardListStoryArgs>;

export const Default: Story = {};
export const WithoutFavorites: Story = { args: { favoriteEnabled: false } };
export const WithDisabledItem: Story = {
  args: {
    entries: entries.map((entry) =>
      entry.id === 3 ? { ...entry, disabled: true } : entry,
    ),
  },
};
export const SingleItem: Story = { args: { entries: [entries[0]] } };
