import type { Meta, StoryObj } from '@storybook/angular';

import { TabsComponent } from './tabs.component';

const meta: Meta<TabsComponent> = {
  title: 'Components/Tabs',
  component: TabsComponent,
  tags: ['autodocs'],

  argTypes: {
    variant: {
      control: 'select',
      options: ['tabs', 'steps'],
    },

    size: {
      control: 'select',
      options: ['small', 'medium'],
    },

    stretch: {
      control: 'boolean',
    },
  },

  args: {
    tabs: [
      {
        id: 'cadastro',
        label: 'Cadastro',
        icon: 'clipboard-list',
      },
      {
        id: 'contatos',
        label: 'Contatos',
        icon: 'package',
        badge: 3,
      },
      {
        id: 'financeiro',
        label: 'Financeiro',
        icon: 'wallet',
      },
    ],

    activeId: 'cadastro',

    ariaLabel: 'Seções do cadastro',

    variant: 'tabs',

    size: 'medium',

    stretch: false,
  },
};

export default meta;

type Story = StoryObj<TabsComponent>;

export const Default: Story = {};

export const Stretched: Story = {
  args: {
    stretch: true,
  },
};

export const Small: Story = {
  args: {
    size: 'small',
  },
};

export const WithDisabledTab: Story = {
  args: {
    tabs: [
      {
        id: 'cadastro',
        label: 'Cadastro',
        icon: 'clipboard-list',
      },
      {
        id: 'contatos',
        label: 'Contatos',
        icon: 'package',
      },
      {
        id: 'financeiro',
        label: 'Financeiro',
        icon: 'wallet',
        disabled: true,
      },
    ],
  },
};

export const Steps: Story = {
  args: {
    variant: 'steps',

    ariaLabel: 'Etapas do orçamento',

    activeId: 'estrutura',

    tabs: [
      {
        id: 'fundacao',
        label: 'Fundação',
        prefix: 1,
        state: 'completed',
      },
      {
        id: 'estrutura',
        label: 'Estrutura',
        prefix: 2,
      },
      {
        id: 'acabamento',
        label: 'Acabamento',
        prefix: 3,
      },
      {
        id: 'entrega',
        label: 'Entrega',
        prefix: 4,
      },
    ],
  },
};

export const StepsWithCompletedItems: Story = {
  args: {
    variant: 'steps',

    activeId: 'acabamento',

    ariaLabel: 'Fluxo de etapas',

    tabs: [
      {
        id: 'fundacao',
        label: 'Fundação',
        prefix: 1,
        state: 'completed',
      },
      {
        id: 'estrutura',
        label: 'Estrutura',
        prefix: 2,
        state: 'completed',
      },
      {
        id: 'acabamento',
        label: 'Acabamento',
        prefix: 3,
      },
      {
        id: 'entrega',
        label: 'Entrega',
        prefix: 4,
      },
    ],
  },
};

export const StepsSmall: Story = {
  args: {
    variant: 'steps',

    size: 'small',

    activeId: 'estrutura',

    tabs: [
      {
        id: 'fundacao',
        label: 'Fundação',
        prefix: 1,
        state: 'completed',
      },
      {
        id: 'estrutura',
        label: 'Estrutura',
        prefix: 2,
      },
      {
        id: 'acabamento',
        label: 'Acabamento',
        prefix: 3,
      },
    ],
  },
};
