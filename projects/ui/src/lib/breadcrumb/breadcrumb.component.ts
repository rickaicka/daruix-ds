import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface DrxBreadcrumbItem {
  label: string;
  route?: string | null;
}

@Component({
  selector: 'drx-breadcrumb',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './breadcrumb.component.html',
  styleUrl: './breadcrumb.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrxBreadcrumbComponent {
  readonly items = input.required<readonly DrxBreadcrumbItem[]>();
  readonly ariaLabel = input('Navegação estrutural');
  readonly title = computed(() => this.items().at(-1)?.label ?? '');
}
