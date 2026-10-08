import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';

import { DrxEditableTableComponent } from './editable-table.component';
import type {
  DrxEditableTreeNode,
  DrxEditableCommitResult,
  DrxEditableDuplicateEvent,
  DrxEditableResponsiveLayout,
  DrxEditableRowRemoved,
  DrxEditableTableColumn,
  DrxEditableValidationErrors,
} from './editable-table.types';

interface BudgetItem {
  clientId: string;
  description: string;
  unit: string;
  quantity: number;
  unitValue: number;
  total: number;
  state: 'unchanged' | 'inserted' | 'updated';
}

interface BudgetItemDraft {
  description: string;
  unit: string;
  quantity: number | null;
  unitValue: number | null;
}

interface EditableTableStoryArgs {
  rows: readonly BudgetItem[];
  rowChildren: ((row: BudgetItem) => readonly DrxEditableTreeNode[]) | null;
  draft: BudgetItemDraft;
  columns: readonly DrxEditableTableColumn<BudgetItem, BudgetItemDraft>[];
  duplicateStrategy: 'allow' | 'reject' | 'replace' | 'merge';
  responsiveLayout: DrxEditableResponsiveLayout;
  rowsChange: (rows: readonly BudgetItem[]) => void;
  draftChange: (draft: BudgetItemDraft) => void;
  committed: (event: DrxEditableCommitResult<BudgetItem>) => void;
  duplicateFound: (event: DrxEditableDuplicateEvent<BudgetItem, BudgetItemDraft>) => void;
  rowRemoved: (event: DrxEditableRowRemoved<BudgetItem>) => void;
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const createDraft = (): BudgetItemDraft => ({
  description: '',
  unit: '',
  quantity: null,
  unitValue: null,
});

const columns: readonly DrxEditableTableColumn<BudgetItem, BudgetItemDraft>[] = [
  {
    key: 'description',
    label: 'Item',
    value: (row) => row.description,
    editor: 'text',
    placeholder: 'Descrição do item',
    width: '34%',
  },
  {
    key: 'unit',
    label: 'Unidade',
    value: (row) => row.unit,
    editor: 'text',
    placeholder: 'UN',
    width: '110px',
    align: 'center',
  },
  {
    key: 'quantity',
    label: 'Quantidade',
    value: (row) => row.quantity,
    editor: 'number',
    min: 0.0001,
    step: 'any',
    width: '140px',
    align: 'right',
  },
  {
    key: 'unitValue',
    label: 'Valor unitário',
    value: (row) => row.unitValue,
    display: (row) => currency.format(row.unitValue),
    editor: 'number',
    min: 0,
    step: 0.01,
    width: '160px',
    align: 'right',
  },
  {
    key: 'total',
    label: 'Total',
    value: (row) => row.total,
    display: (row) => currency.format(row.total),
    editor: 'readonly',
    draftValue: (draft) =>
      draft.quantity === null || draft.unitValue === null
        ? ''
        : currency.format(draft.quantity * draft.unitValue),
    width: '160px',
    align: 'right',
  },
];

const rows: readonly BudgetItem[] = [
  {
    clientId: 'row-1',
    description: 'Cimento CP II 50 kg',
    unit: 'SC',
    quantity: 12,
    unitValue: 38.9,
    total: 466.8,
    state: 'unchanged',
  },
  {
    clientId: 'row-2',
    description: 'Areia média lavada',
    unit: 'M³',
    quantity: 3.5,
    unitValue: 145,
    total: 507.5,
    state: 'updated',
  },
];

const validate = (draft: BudgetItemDraft): DrxEditableValidationErrors => {
  const errors: Record<string, string> = {};

  if (!draft.description.trim()) {
    errors['description'] = 'Informe o item.';
  }

  if (!draft.unit.trim()) {
    errors['unit'] = 'Informe a unidade.';
  }

  if (draft.quantity === null || draft.quantity <= 0) {
    errors['quantity'] = 'A quantidade deve ser maior que zero.';
  }

  if (draft.unitValue === null || draft.unitValue < 0) {
    errors['unitValue'] = 'Informe um valor válido.';
  }

  return errors;
};

const meta: Meta<EditableTableStoryArgs> = {
  title: 'Components/Editable Table',
  component: DrxEditableTableComponent,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Tabela para lançamento em linha. Enter avança entre campos e confirma somente no último editor; Escape cancela a edição.',
      },
    },
  },
  args: {
    rows,
    rowChildren: null,
    draft: createDraft(),
    columns,
    duplicateStrategy: 'reject',
    responsiveLayout: 'scroll',
    rowsChange: fn(),
    draftChange: fn(),
    committed: fn(),
    duplicateFound: fn(),
    rowRemoved: fn(),
  },
  argTypes: {
    columns: { control: false },
    rowChildren: { control: false },
    duplicateStrategy: {
      control: 'select',
      options: ['allow', 'reject', 'replace', 'merge'],
    },
    responsiveLayout: {
      control: 'select',
      options: ['scroll', 'stack'],
    },
    rowsChange: { action: 'rowsChange' },
    draftChange: { action: 'draftChange' },
    committed: { action: 'committed' },
    duplicateFound: { action: 'duplicateFound' },
    rowRemoved: { action: 'rowRemoved' },
  },
  render: (args) => ({
    props: {
      ...args,
      rowKey: (row: BudgetItem) => row.clientId,
      createDraft,
      toDraft: (row: BudgetItem): BudgetItemDraft => ({
        description: row.description,
        unit: row.unit,
        quantity: row.quantity,
        unitValue: row.unitValue,
      }),
      createRow: (draft: BudgetItemDraft): BudgetItem => ({
        clientId: `row-${Date.now()}`,
        ...draft,
        quantity: draft.quantity!,
        unitValue: draft.unitValue!,
        total: draft.quantity! * draft.unitValue!,
        state: 'inserted',
      }),
      updateRow: (row: BudgetItem, draft: BudgetItemDraft): BudgetItem => ({
        ...row,
        ...draft,
        quantity: draft.quantity!,
        unitValue: draft.unitValue!,
        total: draft.quantity! * draft.unitValue!,
        state: row.state === 'inserted' ? 'inserted' : 'updated',
      }),
      validate,
      findDuplicate: (currentRows: readonly BudgetItem[], draft: BudgetItemDraft) =>
        currentRows.find(
          (row) =>
            row.description.trim().toLocaleLowerCase('pt-BR') ===
            draft.description.trim().toLocaleLowerCase('pt-BR'),
        ),
      rowState: (row: BudgetItem) => row.state,
    },
    template: `
      <div style="box-sizing: border-box; min-height: 520px; padding: 24px; background: #f5f7fa;">
        <drx-editable-table
          ariaLabel="Itens do orçamento"
          [columns]="columns"
          [rows]="rows"
          [rowChildren]="rowChildren"
          treeColumn="description"
          [draft]="draft"
          [rowKey]="rowKey"
          [createDraft]="createDraft"
          [toDraft]="toDraft"
          [createRow]="createRow"
          [updateRow]="updateRow"
          [validate]="validate"
          [findDuplicate]="findDuplicate"
          [duplicateStrategy]="duplicateStrategy"
          [rowState]="rowState"
          [responsiveLayout]="responsiveLayout"
          (rowsChange)="rows = $event; rowsChange($event)"
          (draftChange)="draft = $event; draftChange($event)"
          (committed)="committed($event)"
          (duplicateFound)="duplicateFound($event)"
          (rowRemoved)="rowRemoved($event)"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<EditableTableStoryArgs>;

export const Default: Story = {};

export const ReplaceDuplicate: Story = {
  args: { duplicateStrategy: 'replace' },
};

export const ResponsiveCards: Story = {
  args: { responsiveLayout: 'stack' },
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
};


export const ComposicoesExpansiveis: Story = {
  args: {
    rowChildren: (row: BudgetItem) => [{
      key: 'subcomposition', label: 'Subcomposição', state: 'group',
      cells: { description: 'Subcomposição', unit: row.unit, quantity: row.quantity },
      children: [{ key: 'supply', label: 'Insumo de demonstração',
        cells: { description: 'Insumo de demonstração', unit: 'UN', quantity: row.quantity * 2 } }],
    }],
  },
};
