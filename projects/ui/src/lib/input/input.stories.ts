import type { Meta, StoryObj } from '@storybook/angular';

import { InputComponent } from './input.component';

const meta: Meta<InputComponent> = {
  title: 'Components/Input',
  component: InputComponent,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number', 'tel', 'url', 'search'],
    },
    mask: {
      control: 'select',
      options: ['none', 'cpf', 'cnpj', 'document', 'cep', 'phone'],
    },
    inputMode: {
      control: 'select',
      options: ['none', 'text', 'decimal', 'numeric', 'tel', 'search', 'email', 'url'],
    },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    readonly: { control: 'boolean' },
  },
  args: {
    label: 'Especificação',
    placeholder: 'Preencha a especificação do insumo',
    type: 'text',
    mask: 'none',
    inputMode: 'text',
    disabled: false,
    required: false,
    readonly: false,
  },
};

export default meta;

type Story = StoryObj<InputComponent>;

export const Default: Story = {};

export const Cpf: Story = {
  args: {
    label: 'CPF',
    placeholder: '000.000.000-00',
    mask: 'cpf',
    inputMode: 'numeric',
  },
};

export const Cnpj: Story = {
  args: {
    label: 'CNPJ',
    placeholder: '00.000.000/0000-00',
    mask: 'cnpj',
    inputMode: 'numeric',
  },
};

export const Cep: Story = {
  args: {
    label: 'CEP',
    placeholder: '00000-000',
    mask: 'cep',
    inputMode: 'numeric',
  },
};

export const Phone: Story = {
  args: {
    label: 'Telefone',
    placeholder: '(00) 00000-0000',
    type: 'tel',
    mask: 'phone',
    inputMode: 'tel',
  },
};

export const Required: Story = { args: { required: true } };
export const Disabled: Story = { args: { disabled: true } };
