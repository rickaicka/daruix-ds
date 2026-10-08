import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { ButtonComponent } from '../button/button.component';
import { HubIconComponent } from '../icons/hub-icon.component';

@Component({
  selector: 'drx-save-footer',
  standalone: true,
  imports: [ButtonComponent, HubIconComponent],
  templateUrl: './save-footer.component.html',
  styleUrl: './save-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaveFooterComponent {
  /** Estado geral dos botões de gravação padrão. */
  readonly disabled = input(false);

  /** Indica uma operação de gravação em andamento. */
  readonly saving = input(false);

  /** Alterna o label padrão de Salvar para Atualizar. */
  readonly editing = input(false);

  /** Exibição das ações padrão. */
  readonly showSaveAndContinue = input(true);
  readonly showCancel = input(true);
  readonly showSave = input(true);

  /**
   * Torna o container sticky sem impor isso a todos os formulários.
   * Em telas <= 600px o sticky é removido para não ocupar a viewport.
   */
  readonly sticky = input(false);
  readonly stickyOffset = input('0px');

  /** Permite que as ações quebrem linha em footers mais densos. */
  readonly wrapActions = input(true);

  /** Labels das ações padrão. */
  readonly cancelLabel = input('Cancelar');
  readonly saveLabel = input('Salvar');
  readonly updateLabel = input('Atualizar');
  readonly saveAndContinueLabel = input('Salvar e continuar');
  readonly savingLabel = input('Salvando...');

  /** Ícones das ações padrão. */
  readonly cancelIcon = input('circle-slash');
  readonly saveIcon = input('save');
  readonly saveAndContinueIcon = input('step-forward');

  /** Eventos das ações padrão. */
  readonly cancel = output<void>();
  readonly save = output<void>();
  readonly saveAndContinue = output<void>();

  protected readonly saveDisabled = computed(() => this.disabled() || this.saving());

  protected readonly primaryLabel = computed(() => {
    if (this.saving()) {
      return this.savingLabel();
    }

    return this.editing() ? this.updateLabel() : this.saveLabel();
  });

  protected handleCancel(): void {
    if (this.saving()) {
      return;
    }

    this.cancel.emit();
  }

  protected handleSave(): void {
    if (this.saveDisabled()) {
      return;
    }

    this.save.emit();
  }

  protected handleSaveAndContinue(): void {
    if (this.saveDisabled()) {
      return;
    }

    this.saveAndContinue.emit();
  }
}
