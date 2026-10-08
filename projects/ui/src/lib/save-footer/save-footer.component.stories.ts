import type { Meta, StoryObj } from '@storybook/angular';

import { fn } from 'storybook/test';

import { SaveFooterComponent } from './save-footer.component';

interface SaveFooterStoryArgs {
  disabled: boolean;
  saving: boolean;
  editing: boolean;
  showSaveAndContinue: boolean;
  showCancel: boolean;
  showSave: boolean;
  sticky: boolean;
  wrapActions: boolean;
  cancelLabel: string;
  saveLabel: string;
  updateLabel: string;
  saveAndContinueLabel: string;
  savingLabel: string;
  cancelIcon: string;
  saveIcon: string;
  saveAndContinueIcon: string;
  cancel: () => void;
  save: () => void;
  saveAndContinue: () => void;
}

const meta: Meta<SaveFooterStoryArgs> = {
  title: 'Components/Save Footer',
  component: SaveFooterComponent,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
Footer padrão para formulários de cadastro e edição.

Mantém as ações padrão de CRUD, mas também aceita conteúdo projetado para fluxos mais complexos:

- \`drxFooterStart\`: ação isolada à esquerda;
- \`drxFooterAction\`: qualquer quantidade de ações no grupo principal;
- \`drxFooterEnd\`: ação final no grupo principal.

O componente continua sem regras de negócio. Validação, navegação, permissões e persistência pertencem à aplicação consumidora.
        `,
      },
    },
  },
  argTypes: {
    disabled: { control: 'boolean' },
    saving: { control: 'boolean' },
    editing: { control: 'boolean' },
    showSaveAndContinue: { control: 'boolean' },
    showCancel: { control: 'boolean' },
    showSave: { control: 'boolean' },
    sticky: { control: 'boolean' },
    wrapActions: { control: 'boolean' },
    cancelLabel: { control: 'text' },
    saveLabel: { control: 'text' },
    updateLabel: { control: 'text' },
    saveAndContinueLabel: { control: 'text' },
    savingLabel: { control: 'text' },
    cancelIcon: { control: 'text' },
    saveIcon: { control: 'text' },
    saveAndContinueIcon: { control: 'text' },
    cancel: { action: 'cancel' },
    save: { action: 'save' },
    saveAndContinue: { action: 'saveAndContinue' },
  },
  args: {
    disabled: false,
    saving: false,
    editing: false,
    showSaveAndContinue: true,
    showCancel: true,
    showSave: true,
    sticky: false,
    wrapActions: true,
    cancelLabel: 'Cancelar',
    saveLabel: 'Salvar',
    updateLabel: 'Atualizar',
    saveAndContinueLabel: 'Salvar e continuar',
    savingLabel: 'Salvando...',
    cancelIcon: 'circle-slash',
    saveIcon: 'save',
    saveAndContinueIcon: 'step-forward',
    cancel: fn(),
    save: fn(),
    saveAndContinue: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <drx-save-footer
        [disabled]="disabled"
        [saving]="saving"
        [editing]="editing"
        [showSaveAndContinue]="showSaveAndContinue"
        [showCancel]="showCancel"
        [showSave]="showSave"
        [sticky]="sticky"
        [wrapActions]="wrapActions"
        [cancelLabel]="cancelLabel"
        [saveLabel]="saveLabel"
        [updateLabel]="updateLabel"
        [saveAndContinueLabel]="saveAndContinueLabel"
        [savingLabel]="savingLabel"
        [cancelIcon]="cancelIcon"
        [saveIcon]="saveIcon"
        [saveAndContinueIcon]="saveAndContinueIcon"
        (cancel)="cancel()"
        (save)="save()"
        (saveAndContinue)="saveAndContinue()"
      />
    `,
  }),
};

export default meta;

type Story = StoryObj<SaveFooterStoryArgs>;

export const Default: Story = {};
export const Editing: Story = { args: { editing: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Saving: Story = { args: { saving: true } };
export const OnlySave: Story = {
  args: { showCancel: false, showSaveAndContinue: false },
};
export const Sticky: Story = { args: { sticky: true } };

export const FlexibleActions: Story = {
  name: 'Ações flexíveis / orçamento',
  render: () => ({
    template: `
      <drx-save-footer
        [showCancel]="false"
        [showSaveAndContinue]="false"
        [showSave]="false"
        [sticky]="true"
      >
        <button drxFooterStart type="button">Cancelar alterações</button>
        <button drxFooterAction type="button">Etapa anterior</button>
        <button drxFooterAction type="button">Próxima etapa</button>
        <button drxFooterAction type="button">Atualizar totais</button>
        <button drxFooterAction type="button">Salvar revisão</button>
        <button drxFooterEnd type="button">Finalizar revisão</button>
      </drx-save-footer>
    `,
  }),
};

export const Mobile: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
};
