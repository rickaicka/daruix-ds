import { Component, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { HubIconComponent } from '../icons/hub-icon.component';

export type DrxCarSquareType = 'list' | 'state' | 'card'
export type CardContentVariant = 'plain' | 'outlined' | 'soft';

@Component({
  selector: 'drx-card-square',
  imports: [HubIconComponent],
  templateUrl: './card-square.component.html',
  styleUrl: './card-square.component.scss',
})
export class CardSquareComponent {
  readonly modulos = input<any[]>([]);
  readonly children = input<any[]>([]);
  readonly nome = input<string>('');
  readonly icone = input<string>('');
  readonly rota = input<string>('');
  readonly color = input<string>('');
  readonly routing = input<boolean>();
  readonly headerClickable = input(false);
  readonly showFooter = input(false);
  readonly textFooter = input('Ver todos');
  readonly contentVariant = input<CardContentVariant>('plain');
  readonly minHeight = input<string | null>(null);
  readonly headerAction = output<void>();
  readonly footerAction = output<void>();

  private readonly router = inject(Router);

  cardSquareText = () => {
    if (this.children.length > 0) {
    }
  };

  iconColor(cor_icone: string): string {
    return cor_icone?.trim();
  }

  handleHeaderAction(): void {
    if (!this.headerClickable()) {
      return;
    }

    this.headerAction.emit();
  }

  handleFooterAction(): void {
    this.footerAction.emit();
  }
}

