import type { Meta, StoryObj } from '@storybook/angular';
import { delay, of, throwError } from 'rxjs';
import { expect, fn, userEvent, within } from 'storybook/test';

import { DrxAutocompleteComponent } from './autocomplete.component';
import type { DrxAutocompleteSearch } from './autocomplete.types';

interface Company {
  id: number;
  name: string;
  document: string;
}

interface AutocompleteStoryArgs {
  value: Company | null;
  label: string;
  placeholder: string;
  hint: string;
  disabled: boolean;
  required: boolean;
  invalid: boolean;
  minimumSearchLength: number;
  debounceMs: number;
  pageSize: number;
  clearable: boolean;
  allowFreeText: boolean;
  emptyText: string;
  errors: readonly { message: string }[];
  search: DrxAutocompleteSearch<Company>;
  displayWith: (company: Company) => string;
  secondaryText: (company: Company) => string;
  identifyBy: (company: Company) => number;
  selected: (company: Company) => void;
  cleared: () => void;
  freeTextChange: (value: string) => void;
  searchFailed: (error: unknown) => void;
  valueChange: (company: Company | null) => void;
}

const companies: readonly Company[] = [
  { id: 1, name: 'Daruix Engenharia', document: '12.345.678/0001-90' },
  { id: 2, name: 'Construtora Horizonte', document: '98.765.432/0001-10' },
  { id: 3, name: 'Mercado Ipiranga', document: '45.321.987/0001-55' },
  { id: 4, name: 'Projeto Aurora', document: '11.222.333/0001-44' },
  { id: 5, name: 'Serviços Atlas', document: '55.444.333/0001-22' },
  { id: 6, name: 'Comercial Paulista', document: '22.333.444/0001-77' },
];

const searchCompanies: DrxAutocompleteSearch<Company> = (term, page, pageSize) => {
  const normalizedTerm = term
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');
  const filtered = companies.filter((company) =>
    `${company.name} ${company.document}`
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('pt-BR')
      .includes(normalizedTerm),
  );
  const start = (page - 1) * pageSize;

  return of({
    items: filtered.slice(start, start + pageSize),
    hasMore: start + pageSize < filtered.length,
    total: filtered.length,
  }).pipe(delay(180));
};

const failedSearch: DrxAutocompleteSearch<Company> = () =>
  throwError(() => new Error('Falha simulada na pesquisa'));

const meta: Meta<AutocompleteStoryArgs> = {
  title: 'Components/Autocomplete',
  component: DrxAutocompleteComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Autocomplete assíncrono com paginação, navegação por teclado e integração com FormValueControl.',
      },
    },
  },
  argTypes: {
    value: { control: 'object' },
    label: { control: 'text' },
    placeholder: { control: 'text' },
    hint: { control: 'text' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    invalid: { control: 'boolean' },
    minimumSearchLength: { control: { type: 'number', min: 0 } },
    debounceMs: { control: { type: 'number', min: 0 } },
    pageSize: { control: { type: 'number', min: 1 } },
    clearable: { control: 'boolean' },
    allowFreeText: { control: 'boolean' },
    emptyText: { control: 'text' },
    errors: { control: 'object' },
    search: { control: false },
    displayWith: { control: false },
    secondaryText: { control: false },
    identifyBy: { control: false },
    selected: { action: 'selected' },
    cleared: { action: 'cleared' },
    freeTextChange: { action: 'freeTextChange' },
    searchFailed: { action: 'searchFailed' },
    valueChange: { action: 'valueChange' },
  },
  args: {
    value: null,
    label: 'Localizar cliente',
    placeholder: 'Digite o nome ou CNPJ',
    hint: 'Digite pelo menos 2 caracteres.',
    disabled: false,
    required: false,
    invalid: false,
    minimumSearchLength: 2,
    debounceMs: 40,
    pageSize: 3,
    clearable: true,
    allowFreeText: false,
    emptyText: 'Nenhum cliente encontrado.',
    errors: [],
    search: searchCompanies,
    displayWith: (company) => company.name,
    secondaryText: (company) => company.document,
    identifyBy: (company) => company.id,
    selected: fn(),
    cleared: fn(),
    freeTextChange: fn(),
    searchFailed: fn(),
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="width: min(100%, 480px); min-height: 310px;">
        <drx-autocomplete
          [value]="value"
          [label]="label"
          [placeholder]="placeholder"
          [hint]="hint"
          [disabled]="disabled"
          [required]="required"
          [invalid]="invalid"
          [minimumSearchLength]="minimumSearchLength"
          [debounceMs]="debounceMs"
          [pageSize]="pageSize"
          [clearable]="clearable"
          [allowFreeText]="allowFreeText"
          [emptyText]="emptyText"
          [errors]="errors"
          [search]="search"
          [displayWith]="displayWith"
          [secondaryText]="secondaryText"
          [identifyBy]="identifyBy"
          (selected)="selected($event)"
          (cleared)="cleared()"
          (freeTextChange)="freeTextChange($event)"
          (searchFailed)="searchFailed($event)"
          (valueChange)="valueChange($event)"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<AutocompleteStoryArgs>;

export const Default: Story = {};

export const SelectedValue: Story = {
  args: { value: companies[0] },
};

export const WithResults: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');

    await userEvent.type(input, 'Daruix');
    await expect(await canvas.findByRole('option')).toHaveTextContent('Daruix Engenharia');
  },
};

export const Empty: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('combobox'), 'Empresa inexistente');
    await expect(await canvas.findByText('Nenhum cliente encontrado.')).toBeVisible();
  },
};

export const SearchError: Story = {
  args: { search: failedSearch },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('combobox'), 'Daruix');
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'Não foi possível realizar a busca.',
    );
  },
};

export const FreeText: Story = {
  args: { allowFreeText: true, label: 'Descrição livre' },
};

export const Disabled: Story = {
  args: { value: companies[1], disabled: true },
};

export const Invalid: Story = {
  args: {
    required: true,
    invalid: true,
    errors: [{ message: 'Selecione um cliente.' }],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.tab();
    await expect(await canvas.findByText('Selecione um cliente.')).toBeVisible();
  },
};
