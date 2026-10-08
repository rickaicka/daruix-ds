import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'drx-card-list',
  standalone: true,
  template: `
    <div class="card-list">
      <ng-content />
    </div>
  `,
  styleUrl: './card-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardListComponent {}
