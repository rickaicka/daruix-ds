import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';

import type { DrxSidebarModule, DrxSidebarSelection } from './drx-sidebar.models';
import { DrxSidebarComponent } from './drx-sidebar';

interface SidebarStoryArgs {
  items: readonly DrxSidebarModule[];
  currentRoute: string;
  collapsed: boolean;
  logoSrc: string;
  compactLogoSrc: string;
  logoAlt: string;
  logoutLabel: string;
  brandSelected: () => void;
  itemSelected: (selection: DrxSidebarSelection) => void;
  logoutSelected: () => void;
}

const items: readonly DrxSidebarModule[] = [
  {
    id: 'obras',
    label: 'Obras',
    icon: 'hard-hat',
    route: '/hub/obras',
    categories: [
      {
        id: 'obras:compras',
        label: 'Compras e Suprimentos',
        icon: 'shopping-cart',
        features: [
          {
            id: 'obras:compras:composicao-servicos',
            label: 'Composição de Serviços',
            icon: 'clipboard-list',
            route: '/hub/obras/composicao-servicos',
          },
          {
            id: 'obras:compras:requisicao-materiais',
            label: 'Requisição de Materiais',
            icon: 'package-search',
            route: '/hub/obras/requisicao-materiais',
          },
        ],
      },
      {
        id: 'obras:controles',
        label: 'Controles',
        icon: 'sliders-horizontal',
        features: [
          {
            id: 'obras:controles:planilha-orcamentos',
            label: 'Planilha de Orçamentos',
            icon: 'calculator',
            route: '/hub/obras/planilha-orcamentos',
          },
          {
            id: 'obras:controles:medicoes',
            label: 'Medições',
            icon: 'clipboard-list',
            route: '/hub/obras/medicoes',
            disabled: true,
          },
        ],
      },
    ],
  },
  {
    id: 'financeiro',
    label: 'Financeiro',
    icon: 'wallet',
    route: '/hub/financeiro',
    categories: [
      {
        id: 'financeiro:operacoes',
        label: 'Operações',
        icon: 'receipt-text',
        features: [
          {
            id: 'financeiro:operacoes:pagamentos',
            label: 'Pagamentos',
            icon: 'badge-dollar-sign',
            route: '/hub/financeiro/pagamentos',
          },
        ],
      },
    ],
  },
  {
    id: 'relatorios',
    label: 'Relatórios',
    icon: 'chart-bar',
    route: '/hub/relatorios',
    categories: [],
  },
  {
    id: 'administracao',
    label: 'Administração',
    icon: 'settings',
    route: '/hub/administracao',
    categories: [],
  },
];

const meta: Meta<SidebarStoryArgs> = {
  title: 'Components/Drx Sidebar',
  component: DrxSidebarComponent,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Navegação em três níveis: módulo, categoria e feature. A rota atual mantém aberto somente o caminho relacionado.',
      },
    },
  },
  argTypes: {
    items: { control: 'object' },
    currentRoute: { control: 'text' },
    collapsed: { control: 'boolean' },
    logoSrc: { control: 'text' },
    compactLogoSrc: { control: 'text' },
    logoAlt: { control: 'text' },
    logoutLabel: { control: 'text' },
    brandSelected: { action: 'brandSelected' },
    itemSelected: { action: 'itemSelected' },
    logoutSelected: { action: 'logoutSelected' },
  },
  args: {
    items,
    currentRoute: '/hub/obras/planilha-orcamentos/15?tab=itens',
    collapsed: false,
    logoSrc: '/logo_horz_hub_wt.png',
    compactLogoSrc: '/D_solo.png',
    logoAlt: 'Daruix Hub',
    logoutLabel: 'Sair',
    brandSelected: fn(),
    itemSelected: fn(),
    logoutSelected: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="height: 760px; min-width: 340px; background: #f5f7fa; overflow: hidden;">
        <drx-sidebar
          [items]="items"
          [currentRoute]="currentRoute"
          [collapsed]="collapsed"
          [logoSrc]="logoSrc"
          [compactLogoSrc]="compactLogoSrc"
          [logoAlt]="logoAlt"
          [logoutLabel]="logoutLabel"
          (brandSelected)="brandSelected()"
          (itemSelected)="itemSelected($event)"
          (logoutSelected)="logoutSelected()"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<SidebarStoryArgs>;

export const ActiveFeature: Story = {};

export const ActiveCategoryFromAnotherModule: Story = {
  args: { currentRoute: '/hub/financeiro/pagamentos' },
};

export const Collapsed: Story = {
  args: { collapsed: true },
  parameters: {
    docs: {
      description: {
        story: 'No modo recolhido, passe o mouse ou clique em um módulo para abrir o flyout.',
      },
    },
  },
};

export const NoActiveRoute: Story = {
  args: { currentRoute: '/hub/dashboard' },
};

export const ModuleWithoutCategories: Story = {
  args: { currentRoute: '/hub/administracao' },
};
