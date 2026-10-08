import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HubIconComponent } from '../icons/hub-icon.component';

export type DrxBadgeTone =
  | 'neutral'
  | 'info'
  | 'warning'
  | 'success'
  | 'danger'
  | 'purple';

export type DrxBadgeSize = 'small' | 'medium';

export interface DrxBadgeConfig {
  label: string;
  tone?: DrxBadgeTone;
  size?: DrxBadgeSize;
  icon?: string | null;
}

@Component({
  selector: 'drx-badge',
  standalone: true,
  imports: [HubIconComponent],
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrxBadgeComponent {
  readonly label = input.required<string | null>();
  readonly tone = input<DrxBadgeTone>('neutral');
  readonly size = input<DrxBadgeSize>('small');
  readonly icon = input<string | null>(null);
}
