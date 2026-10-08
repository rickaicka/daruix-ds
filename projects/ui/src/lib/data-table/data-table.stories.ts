import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';

import { DrxDataTableComponent } from './data-table.component';
import type {
  DrxDataTableMode,
  DrxTableAction,
  DrxTableColumn,
  DrxTableQuery,
  DrxTableRowAction,
  DrxTableSort,
} from './data-table.types';

interface BudgetRow {
  id: number;
  number: string;
  client: string;
  date: string;
  status: 'DRAFT' | 'FINALIZED' | 'CANCELLED';
  total: number;
}

interface DataTableStoryArgs {
  rows: readonly BudgetRow[];
  columns: readonly DrxTableColumn<BudgetRow>[];
  actions: readonly DrxTableAction<BudgetRow>[];
  mode: DrxDataTableMode;
  loading: boolean;
  total: number;
  page: number;
  pageSize: number;
  pageSizeOptions: readonly number[];
  pagination: boolean;
  search: string;
  filters: Readonly<Record<string, string>>;
  sort: DrxTableSort | null;
  title: string;
  icon: string | null;
  searchable: boolean;
  columnFilters: boolean;
  searchPlaceholder: string;
  emptyText: string;
  primaryActionLabel: string;
  primaryActionIcon: string | null;
  primaryActionDisabled: boolean;
  queryChange: (query: DrxTableQuery) => void;
  rowAction: (event: DrxTableRowAction<BudgetRow>) => void;
  primaryAction: () => void;
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const statusLabels: Record<BudgetRow['status'], string> = {
  DRAFT: 'Rascunho',
  FINALIZED: 'Finalizada',
  CANCELLED: 'Cancelada',
};

const rows: readonly BudgetRow[] = [
  {
    id: 1,
    number: 'PO-2026-001',
    client: 'Daruix Engenharia',
    date: '2026-09-01',
    status: 'DRAFT',
    total: 127500.4,
  },
  {
    id: 2,
    number: 'PO-2026-002',
    client: 'Mercado Ipiranga',
    date: '2026-08-29',
    status: 'FINALIZED',
    total: 84200,
  },
  {
    id: 3,
    number: 'PO-2026-003',
    client: 'Projeto Aurora',
    date: '2026-08-27',
    status: 'CANCELLED',
    total: 18340.75,
  },
  {
    id: 4,
    number: 'PO-2026-004',
    client: 'Construtora Horizonte',
    date: '2026-08-24',
    status: 'FINALIZED',
    total: 246900,
  },
  {
    id: 5,
    number: 'PO-2026-005',
    client: 'Serviços Atlas',
    date: '2026-08-20',
    status: 'DRAFT',
    total: 59800.1,
  },
  {
    id: 6,
    number: 'PO-2026-006',
    client: 'Comercial Paulista',
    date: '2026-08-18',
    status: 'DRAFT',
    total: 92110,
  },
  {
    id: 7,
    number: 'PO-2026-007',
    client: 'Edifício Central',
    date: '2026-08-14',
    status: 'FINALIZED',
    total: 410500,
  },
  {
    id: 8,
    number: 'PO-2026-008',
    client: 'Instituto Horizonte',
    date: '2026-08-10',
    status: 'DRAFT',
    total: 73500,
  },
];

const columns: readonly DrxTableColumn<BudgetRow>[] = [
  {
    key: 'number',
    label: 'Orçamento',
    value: (row) => row.number,
    sortable: true,
    filterable: true,
    width: '150px',
  },
  {
    key: 'client',
    label: 'Cliente',
    value: (row) => row.client,
    sortable: true,
    filterable: true,
  },
  {
    key: 'date',
    label: 'Data',
    value: (row) => row.date,
    display: (row) => new Date(`${row.date}T12:00:00`).toLocaleDateString('pt-BR'),
    sortable: true,
    filterable: true,
    filter: { type: 'date' },
    width: '130px',
  },
  {
    key: 'status',
    label: 'Status',
    value: (row) => row.status,
    sortable: true,
    filterable: true,
    filter: {
      type: 'select',
      options: [
        { value: 'DRAFT', label: 'Rascunho' },
        { value: 'FINALIZED', label: 'Finalizada' },
        { value: 'CANCELLED', label: 'Cancelada' },
      ],
    },
    badge: (row) => ({
      label: statusLabels[row.status],
      tone:
        row.status === 'FINALIZED' ? 'success' : row.status === 'CANCELLED' ? 'danger' : 'warning',
    }),
    width: '130px',
  },
  {
    key: 'total',
    label: 'Total',
    value: (row) => row.total,
    display: (row) => currency.format(row.total),
    searchable: false,
    sortable: true,
    filterable: false,
    align: 'right',
    width: '150px',
  },
];

const actions: readonly DrxTableAction<BudgetRow>[] = [
  { id: 'view', label: 'Visualizar', icon: 'eye' },
  {
    id: 'edit',
    label: 'Editar',
    icon: 'pencil',
    disabled: (row) => row.status === 'CANCELLED',
  },
  {
    id: 'delete',
    label: 'Excluir',
    icon: 'trash',
    hidden: (row) => row.status === 'FINALIZED',
  },
];

const meta: Meta<DataTableStoryArgs> = {
  title: 'Components/Data Table',
  component: DrxDataTableComponent,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Tabela reutilizável com busca, filtros, ordenação, paginação, badges e ações por linha. Suporta processamento no cliente e no servidor.',
      },
    },
  },
  argTypes: {
    rows: { control: 'object' },
    columns: { control: false },
    actions: { control: false },
    mode: { control: 'select', options: ['client', 'server'] },
    loading: { control: 'boolean' },
    total: { control: { type: 'number', min: 0 } },
    page: { control: { type: 'number', min: 1 } },
    pageSize: { control: { type: 'number', min: 1 } },
    pageSizeOptions: { control: 'object' },
    pagination: { control: 'boolean' },
    search: { control: 'text' },
    filters: { control: 'object' },
    sort: { control: 'object' },
    title: { control: 'text' },
    icon: { control: 'text' },
    searchable: { control: 'boolean' },
    columnFilters: { control: 'boolean' },
    searchPlaceholder: { control: 'text' },
    emptyText: { control: 'text' },
    primaryActionLabel: { control: 'text' },
    primaryActionIcon: { control: 'text' },
    primaryActionDisabled: { control: 'boolean' },
    queryChange: { action: 'queryChange' },
    rowAction: { action: 'rowAction' },
    primaryAction: { action: 'primaryAction' },
  },
  args: {
    rows,
    columns,
    actions,
    mode: 'client',
    loading: false,
    total: rows.length,
    page: 1,
    pageSize: 5,
    pageSizeOptions: [5, 10, 20],
    pagination: true,
    search: '',
    filters: {},
    sort: null,
    title: 'Planilhas de orçamento',
    icon: 'calculator',
    searchable: true,
    columnFilters: true,
    searchPlaceholder: 'Pesquisar orçamento ou cliente...',
    emptyText: 'Nenhuma planilha encontrada.',
    primaryActionLabel: 'Nova planilha',
    primaryActionIcon: 'circle-plus',
    primaryActionDisabled: false,
    queryChange: fn(),
    rowAction: fn(),
    primaryAction: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="box-sizing: border-box; min-height: 620px; padding: 24px; background: #f5f7fa;">
        <drx-data-table
          [rows]="rows"
          [columns]="columns"
          [actions]="actions"
          [mode]="mode"
          [loading]="loading"
          [total]="total"
          [page]="page"
          [pageSize]="pageSize"
          [pageSizeOptions]="pageSizeOptions"
          [pagination]="pagination"
          [search]="search"
          [filters]="filters"
          [sort]="sort"
          [title]="title"
          [icon]="icon"
          [searchable]="searchable"
          [columnFilters]="columnFilters"
          [searchPlaceholder]="searchPlaceholder"
          [emptyText]="emptyText"
          [primaryActionLabel]="primaryActionLabel"
          [primaryActionIcon]="primaryActionIcon"
          [primaryActionDisabled]="primaryActionDisabled"
          (queryChange)="queryChange($event)"
          (rowAction)="rowAction($event)"
          (primaryAction)="primaryAction()"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<DataTableStoryArgs>;

export const ClientSide: Story = {};

export const SortedAndFiltered: Story = {
  args: {
    filters: { status: 'DRAFT' },
    sort: { key: 'total', direction: 'desc' },
  },
};

export const ServerSide: Story = {
  args: {
    mode: 'server',
    rows: rows.slice(0, 5),
    total: 130,
    page: 1,
    pageSize: 5,
  },
};

export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { rows: [], total: 0 } };

export const ReadOnly: Story = {
  args: {
    actions: [],
    primaryActionLabel: '',
    columnFilters: false,
  },
};
