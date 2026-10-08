import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';

import { DrxSelectComponent } from './select.component';
import type { DrxSelectOption } from './select.types';

interface SelectStoryArgs {
  value: string;
  label: string;
  hint: string;
  placeholder: string;
  options: readonly DrxSelectOption[];
  disabled: boolean;
  readonly: boolean;
  required: boolean;
  invalid: boolean;
  errors: readonly { message: string }[];
  valueChange: (value: string) => void;
  selectionChange: (value: string) => void;
  touch: () => void;
}

const options: readonly DrxSelectOption[] = [
  { value: 'material', label: 'Material' },
  { value: 'mao-de-obra', label: 'Mão de obra' },
  { value: 'equipamento', label: 'Equipamento' },
  { value: 'descontinuado', label: 'Descontinuado', disabled: true },
];

const meta: Meta<SelectStoryArgs> = {
  title: 'Components/Select',
  component: DrxSelectComponent,
  tags: ['autodocs'],
  argTypes: {
    value: { control: 'select', options: ['', 'material', 'mao-de-obra', 'equipamento'] },
    label: { control: 'text' },
    hint: { control: 'text' },
    placeholder: { control: 'text' },
    options: { control: 'object' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    required: { control: 'boolean' },
    invalid: { control: 'boolean' },
    errors: { control: 'object' },
    valueChange: { action: 'valueChange' },
    selectionChange: { action: 'selectionChange' },
    touch: { action: 'touch' },
  },
  args: {
    value: '',
    label: 'Tipo de insumo',
    hint: 'Selecione a classificação do insumo.',
    placeholder: 'Selecione uma opção',
    options,
    disabled: false,
    readonly: false,
    required: false,
    invalid: false,
    errors: [],
    valueChange: fn(),
    selectionChange: fn(),
    touch: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="width: min(100%, 380px);">
        <drx-select
          [value]="value"
          [label]="label"
          [hint]="hint"
          [placeholder]="placeholder"
          [options]="options"
          [disabled]="disabled"
          [readonly]="readonly"
          [required]="required"
          [invalid]="invalid"
          [errors]="errors"
          (valueChange)="valueChange($event)"
          (selectionChange)="selectionChange($event)"
          (touch)="touch()"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<SelectStoryArgs>;

export const Default: Story = {};
export const Selected: Story = { args: { value: 'material' } };
export const Required: Story = { args: { required: true } };
export const Disabled: Story = { args: { value: 'equipamento', disabled: true } };
export const Readonly: Story = { args: { value: 'mao-de-obra', readonly: true } };
export const Invalid: Story = {
  args: {
    required: true,
    invalid: true,
    hint: '',
    errors: [{ message: 'Selecione um tipo de insumo.' }],
  },
};
