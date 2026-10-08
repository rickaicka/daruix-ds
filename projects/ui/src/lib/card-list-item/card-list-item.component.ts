import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HubIconComponent } from '../icons/hub-icon.component';

@Component({
  selector: 'drx-card-list-item',
  standalone: true,
  imports: [HubIconComponent],
  templateUrl: './card-list-item.component.html',
  styleUrl: './card-list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardListItemComponent {
  readonly label = input.required<string>();

  readonly clickable = input(false);
  readonly showArrow = input(false);

  readonly favoriteEnabled = input(false);
  readonly favorite = input(false);

  readonly disabled = input(false);

  readonly itemClick = output<void>();
  readonly favoriteChange = output<boolean>();

  handleItemClick(): void {
    if (!this.clickable() || this.disabled()) {
      return;
    }

    this.itemClick.emit();
  }

  handleFavorite(event: Event): void {
    event.stopPropagation();

    if (this.disabled()) {
      return;
    }

    this.favoriteChange.emit(!this.favorite());
  }
}
