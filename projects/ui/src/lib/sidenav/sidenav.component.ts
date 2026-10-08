import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  input,
  output,
} from '@angular/core';

import { HubIconComponent } from '../icons/hub-icon.component';

export type DrxSidenavPosition = 'left' | 'right';
export type DrxSidenavCloseReason = 'backdrop' | 'button' | 'escape';

@Component({
  selector: 'drx-sidenav',
  standalone: true,
  imports: [HubIconComponent],
  templateUrl: './sidenav.component.html',
  styleUrl: './sidenav.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrxSidenavComponent {
  /** Controlado pelo componente consumidor. */
  readonly open = input(false);

  /** Título exibido no header quando informado. */
  readonly title = input('');

  /** Texto complementar abaixo do título. */
  readonly subtitle = input('');

  /** Lado de entrada do painel. O padrão do DS é à direita. */
  readonly position = input<DrxSidenavPosition>('right');

  /**
   * Largura máxima do painel em desktop.
   * Em telas pequenas o componente ocupa 100vw automaticamente.
   */
  readonly width = input('min(720px, 92vw)');

  readonly closeOnBackdrop = input(true);
  readonly closeOnEscape = input(true);
  readonly showCloseButton = input(true);

  /**
   * Se true, o conteúdo e o footer podem rolar separadamente:
   * header/footer permanecem visíveis e só o body rola.
   */
  readonly stickyFooter = input(true);

  /** Label acessível quando não houver title. */
  readonly ariaLabel = input('Painel lateral');

  /** Solicita ao pai que altere [open] para false. */
  readonly close = output<DrxSidenavCloseReason>();

  protected readonly panelLabel = computed(() => this.title().trim() || this.ariaLabel());

  protected requestClose(reason: DrxSidenavCloseReason): void {
    if (!this.open()) {
      return;
    }

    if (reason === 'backdrop' && !this.closeOnBackdrop()) {
      return;
    }

    if (reason === 'escape' && !this.closeOnEscape()) {
      return;
    }

    this.close.emit(reason);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.requestClose('escape');
  }
}
