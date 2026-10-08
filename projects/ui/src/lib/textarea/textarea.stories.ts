import type { Meta, StoryObj } from '@storybook/angular';

import { TextareaComponent } from './textarea.component';

const meta: Meta<TextareaComponent> = {
  title: 'Components/Textarea',
  component: TextareaComponent,
  tags: ['autodocs'],
  argTypes: {
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    readonly: { control: 'boolean' },
    rows: { control: { type: 'number', min: 1, max: 12 } },
    resize: {
      control: 'select',
      options: ['none', 'vertical', 'horizontal', 'both'],
    },
  },
  args: {
    label: 'Considerações',
    placeholder: 'Digite as considerações do orçamento',
    rows: 3,
    resize: 'vertical',
    disabled: false,
    required: false,
    readonly: false,
  },
};

export default meta;

type Story = StoryObj<TextareaComponent>;

export const Default: Story = {};
export const Required: Story = { args: { required: true } };
export const Readonly: Story = {
  args: {
    readonly: true,
    value: 'Conteúdo preservado somente para consulta.',
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const Large: Story = { args: { rows: 8 } };
export const NoResize: Story = { args: { resize: 'none' } };
