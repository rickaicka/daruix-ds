import type { Meta, StoryObj } from '@storybook/angular';

import { DrxBadgeComponent } from './badge.component';

const meta: Meta<DrxBadgeComponent> = {
  title: 'Components/Badge',
  component: DrxBadgeComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Indicador compacto de estado, categoria ou contexto.',
      },
    },
  },
  argTypes: {
    label: { control: 'text' },
    tone: {
      control: 'select',
      options: ['neutral', 'info', 'warning', 'success', 'danger', 'purple'],
    },
    size: {
      control: 'select',
      options: ['small', 'medium'],
    },
    icon: { control: 'text' },
  },
  args: {
    label: 'Rascunho',
    tone: 'neutral',
    size: 'small',
    icon: null,
  },
};

export default meta;
type Story = StoryObj<DrxBadgeComponent>;

export const Default: Story = {};

export const WithIcon: Story = {
  args: {
    label: 'Concluído',
    tone: 'success',
    size: 'medium',
    icon: 'circle-check',
  },
};

export const Tones: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
        <drx-badge label="Neutro" tone="neutral" />
        <drx-badge label="Informação" tone="info" />
        <drx-badge label="Atenção" tone="warning" />
        <drx-badge label="Concluído" tone="success" icon="circle-check" />
        <drx-badge label="Falha" tone="danger" icon="circle-slash" />
        <drx-badge label="Especial" tone="purple" />
      </div>
    `,
  }),
};
