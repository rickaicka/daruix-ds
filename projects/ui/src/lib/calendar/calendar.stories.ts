import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';

import { DrxCalendarComponent } from './calendar.component';

interface CalendarStoryArgs {
  value: string;
  label: string;
  hint: string;
  placeholder: string;
  disabled: boolean;
  readonly: boolean;
  required: boolean;
  invalid: boolean;
  minDate: string | null;
  maxDate: string | null;
  errors: readonly { message: string }[];
  valueChange: (value: string) => void;
  touch: () => void;
}

const meta: Meta<CalendarStoryArgs> = {
  title: 'Components/Calendar',
  component: DrxCalendarComponent,
  tags: ['autodocs'],
  argTypes: {
    value: { control: 'text' },
    label: { control: 'text' },
    hint: { control: 'text' },
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    required: { control: 'boolean' },
    invalid: { control: 'boolean' },
    minDate: { control: 'text' },
    maxDate: { control: 'text' },
    errors: { control: 'object' },
    valueChange: { action: 'valueChange' },
    touch: { action: 'touch' },
  },
  args: {
    value: '2026-09-02',
    label: 'Data de referência',
    hint: 'Informe a data do orçamento.',
    placeholder: 'dd/mm/aaaa',
    disabled: false,
    readonly: false,
    required: false,
    invalid: false,
    minDate: null,
    maxDate: null,
    errors: [],
    valueChange: fn(),
    touch: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="width: min(100%, 360px);">
        <drx-calendar
          [value]="value"
          [label]="label"
          [hint]="hint"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [readonly]="readonly"
          [required]="required"
          [invalid]="invalid"
          [minDate]="minDate"
          [maxDate]="maxDate"
          [errors]="errors"
          (valueChange)="valueChange($event)"
          (touch)="touch()"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<CalendarStoryArgs>;

export const Default: Story = {};
export const Required: Story = { args: { required: true } };
export const Readonly: Story = { args: { readonly: true } };
export const Disabled: Story = { args: { disabled: true } };
export const WithLimits: Story = {
  args: {
    minDate: '2026-09-01',
    maxDate: '2026-12-31',
    hint: 'Período permitido: setembro a dezembro de 2026.',
  },
};
export const Invalid: Story = {
  args: {
    value: '',
    required: true,
    invalid: true,
    hint: '',
    errors: [{ message: 'A data de referência é obrigatória.' }],
  },
};
