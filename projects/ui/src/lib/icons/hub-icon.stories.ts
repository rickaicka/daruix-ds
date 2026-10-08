import type { Meta, StoryObj } from '@storybook/angular';

import { HubIconComponent } from './hub-icon.component';

interface HubIconStoryArgs {
  name: string;
  action: boolean;
}

const iconNames = [
  'dashboard',
  'obra',
  'hard-hat',
  'financeiro',
  'settings',
  'folder-kanban',
  'shopping-cart',
  'clipboard-list',
  'calculator',
  'file-plus-2',
  'search',
  'save',
  'pencil',
  'trash',
  'circle-check',
  'circle-slash',
  'calendar-days',
  'log-out',
] as const;

const meta: Meta<HubIconStoryArgs> = {
  title: 'Components/Hub Icon',
  component: HubIconComponent,
  tags: ['autodocs'],
  argTypes: {
    name: { control: 'select', options: iconNames },
    action: { control: 'boolean' },
  },
  args: {
    name: 'dashboard',
    action: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: inline-flex; color: #c00d0e; --hub-icon-size: 28px;">
        <app-hub-icon [name]="name" [action]="action" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<HubIconStoryArgs>;

export const Default: Story = {};

export const Gallery: Story = {
  args: { name: 'dashboard' },
  render: () => ({
    props: { iconNames },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px;">
        @for (iconName of iconNames; track iconName) {
          <div style="display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 10px 12px; color: #202938; border: 1px solid #dce1e8; border-radius: 8px; background: #fff; --hub-icon-size: 20px;">
            <app-hub-icon [name]="iconName" />
            <code style="font-size: 12px;">{{ iconName }}</code>
          </div>
        }
      </div>
    `,
  }),
};

export const UnknownFallback: Story = {
  args: { name: 'icone-nao-cadastrado' },
  parameters: {
    docs: {
      description: {
        story: 'Nomes desconhecidos utilizam o ícone de ajuda como fallback.',
      },
    },
  },
};
