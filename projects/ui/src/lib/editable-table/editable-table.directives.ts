import { Directive, TemplateRef, inject, input } from '@angular/core';

import type {
  DrxEditableCellContext,
  DrxEditableEditorContext,
  DrxEditableRowContext,
  DrxEditableTreeCellContext,
} from './editable-table.types';

@Directive({
  selector: 'ng-template[drxEditableCell]',
  standalone: true,
})
export class DrxEditableCellDefDirective<T, D extends object> {
  readonly columnKey = input.required<string>({ alias: 'drxEditableCell' });
  readonly template =
    inject<TemplateRef<DrxEditableCellContext<T, D>>>(TemplateRef);
}

@Directive({
  selector: 'ng-template[drxEditableEditor]',
  standalone: true,
})
export class DrxEditableEditorDefDirective<T, D extends object> {
  readonly columnKey = input.required<string>({ alias: 'drxEditableEditor' });
  readonly template =
    inject<TemplateRef<DrxEditableEditorContext<T, D>>>(TemplateRef);
}

/** Renderiza uma ou mais linhas relacionadas logo abaixo da linha principal. */
@Directive({
  selector: 'ng-template[drxEditableRowDetails]',
  standalone: true,
})
export class DrxEditableRowDetailsDefDirective<T> {
  readonly template =
    inject<TemplateRef<DrxEditableRowContext<T>>>(TemplateRef);
}

/** Substitui as ações padrão de editar/excluir de cada linha. */
@Directive({
  selector: 'ng-template[drxEditableRowActions]',
  standalone: true,
})
export class DrxEditableRowActionsDefDirective<T> {
  readonly template =
    inject<TemplateRef<DrxEditableRowContext<T>>>(TemplateRef);
}

/** Marca o controle que confirma a linha ao pressionar Enter. */
@Directive({
  selector: '[drxEditableCommitOnEnter]',
  standalone: true,
})
export class DrxEditableCommitOnEnterDirective {}

/** Marca controles intermediários nos quais Enter deve avançar o foco. */
@Directive({
  selector: '[drxEditableNextOnEnter]',
  standalone: true,
})
export class DrxEditableNextOnEnterDirective {}

/** Marca o primeiro controle que recebe foco depois de inserir uma linha. */
@Directive({
  selector: '[drxEditableAutofocus]',
  standalone: true,
})
export class DrxEditableAutofocusDirective {}

/** Personaliza uma célula dos filhos. Use "$actions" para a coluna de ações. */
@Directive({
  selector: 'ng-template[drxEditableTreeCell]',
  standalone: true,
})
export class DrxEditableTreeCellDefDirective<T> {
  readonly columnKey = input.required<string>({ alias: 'drxEditableTreeCell' });
  readonly template = inject<TemplateRef<DrxEditableTreeCellContext<T>>>(TemplateRef);
}
