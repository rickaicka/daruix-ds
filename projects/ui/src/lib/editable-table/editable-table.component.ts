import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  contentChild,
  contentChildren,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { HubIconComponent } from '../icons/hub-icon.component';
import {
  DrxEditableCellDefDirective,
  DrxEditableTreeCellDefDirective,
  DrxEditableEditorDefDirective,
  DrxEditableRowActionsDefDirective,
  DrxEditableRowDetailsDefDirective,
} from './editable-table.directives';
import type {
  DrxEditableTreeNode,
  DrxEditableRowExpansion,
  DrxEditableTreeExpansion,
  DrxEditableVisibleTreeNode,
  DrxEditableCommitResult,
  DrxEditableDuplicateEvent,
  DrxEditableDuplicateStrategy,
  DrxEditableResponsiveLayout,
  DrxEditableRowChanged,
  DrxEditableRowRemoved,
  DrxEditableTableColumn,
  DrxEditableTableKey,
  DrxEditableValidationErrors,
} from './editable-table.types';

@Component({
  selector: 'drx-editable-table',
  standalone: true,
  imports: [NgTemplateOutlet, HubIconComponent],
  templateUrl: './editable-table.component.html',
  styleUrl: './editable-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrxEditableTableComponent<T, D extends object> {
  readonly columns = input.required<readonly DrxEditableTableColumn<T, D>[]>();
  readonly rows = model<readonly T[]>([]);
  readonly draft = model.required<D>();

  readonly rowKey = input.required<(row: T) => DrxEditableTableKey>();
  readonly createDraft = input.required<() => D>();
  readonly toDraft = input.required<(row: T) => D>();
  readonly createRow = input.required<(draft: D) => T>();
  readonly updateRow = input.required<(row: T, draft: D) => T>();
  readonly mergeRow = input<((row: T, draft: D) => T) | null>(null);
  readonly validate = input<(draft: D) => DrxEditableValidationErrors>(() => ({}));

  readonly findDuplicate = input<
    ((rows: readonly T[], draft: D) => T | undefined) | null
  >(null);

  readonly duplicateStrategy =
    input<DrxEditableDuplicateStrategy>('reject');

  readonly duplicateErrorText =
    input('Este item já foi adicionado.');

  readonly editable = input(true);
  readonly busy = input(false);
  readonly showActions = input(true);

  readonly canEditRow = input<(row: T) => boolean>(() => true);
  readonly canRemoveRow = input<(row: T) => boolean>(() => true);
  readonly rowState = input<(row: T) => string | null>(() => null);

  /** null mantém o comportamento anterior de drxEditableRowDetails. */
  readonly rowChildren = input<((row: T) => readonly DrxEditableTreeNode[]) | null>(null);
  readonly isRowExpandable = input<((row: T) => boolean) | null>(null);
  readonly rowChildrenStatus = input<(row: T) => string>(() => '');
  readonly treeColumn = input<string | null>(null);
  readonly treeRowLabel = input<(row: T) => string>(() => 'itens da linha');
  readonly expandedRowKeys = model<readonly DrxEditableTableKey[]>([]);
  readonly expandedTreeKeys = model<readonly string[]>([]);
  readonly rowExpansionChange = output<DrxEditableRowExpansion<T>>();
  readonly treeExpansionChange = output<DrxEditableTreeExpansion<T>>();

  private readonly treeCellDefinitions = contentChildren<DrxEditableTreeCellDefDirective<T>>(
    DrxEditableTreeCellDefDirective, { descendants: true },
  );

  readonly visibleTreeRows = computed(() => {
    const result = new Map<DrxEditableTableKey, DrxEditableVisibleTreeNode[]>();
    const children = this.rowChildren();
    if (!children) return result;
    const expanded = new Set(this.expandedTreeKeys());
    const roots = new Set(this.expandedRowKeys());
    for (const row of this.rows()) {
      const rootKey = this.rowKey()(row);
      if (!roots.has(rootKey)) continue;
      const visible: DrxEditableVisibleTreeNode[] = [];
      const visit = (nodes: readonly DrxEditableTreeNode[], path: readonly DrxEditableTableKey[],
        ancestors: ReadonlySet<DrxEditableTreeNode>): void => {
        for (const node of nodes) {
          // Guard against accidental object cycles in caller-provided data.
          if (ancestors.has(node)) continue;
          const nextPath = [...path, node.key];
          const key = this.treeKey(rootKey, nextPath);
          visible.push({ node, path: nextPath, key, depth: nextPath.length });
          if (expanded.has(key) && node.children?.length) {
            visit(node.children, nextPath, new Set([...ancestors, node]));
          }
        }
      };
      visit(children(row), [], new Set());
      result.set(rootKey, visible);
    }
    return result;
  });

  treeCellTemplate(key: string): DrxEditableTreeCellDefDirective<T> | undefined {
    return this.treeCellDefinitions().find(definition => definition.columnKey() === key);
  }

  isTreeColumn(key: string): boolean {
    return key === (this.treeColumn() ?? this.columns()[0]?.key);
  }

  canExpand(row: T): boolean {
    return this.rowChildren() !== null &&
      (this.isRowExpandable()?.(row) ?? Boolean(this.rowChildren()?.(row).length));
  }

  isRowExpanded(row: T): boolean {
    return this.expandedRowKeys().includes(this.rowKey()(row));
  }

  toggleRowExpansion(row: T, event?: Event): void {
    event?.stopPropagation();
    if (!this.canExpand(row)) return;
    const key = this.rowKey()(row);
    const expanded = !this.isRowExpanded(row);
    this.expandedRowKeys.update(keys => expanded ? [...keys, key] : keys.filter(value => value !== key));
    this.rowExpansionChange.emit({ row, expanded });
  }

  canExpandTreeNode(node: DrxEditableTreeNode): boolean {
    return node.expandable ?? Boolean(node.children?.length);
  }

  isTreeNodeExpanded(key: string): boolean {
    return this.expandedTreeKeys().includes(key);
  }

  toggleTreeExpansion(row: T, entry: DrxEditableVisibleTreeNode, event?: Event): void {
    event?.stopPropagation();
    if (!this.canExpandTreeNode(entry.node)) return;
    const expanded = !this.isTreeNodeExpanded(entry.key);
    this.expandedTreeKeys.update(keys => expanded ? [...keys, entry.key] : keys.filter(key => key !== entry.key));
    this.treeExpansionChange.emit({ row, node: entry.node, path: entry.path, expanded });
  }

  private treeKey(root: DrxEditableTableKey, path: readonly DrxEditableTableKey[]): string {
    return JSON.stringify([root, ...path]);
  }

  readonly isDraftEmpty =
    input<((draft: D) => boolean) | null>(null);

  readonly confirmRemove =
    input<((row: T) => boolean | Promise<boolean>) | null>(null);

  readonly ariaLabel = input('Tabela editável');
  readonly emptyText = input('Nenhum item cadastrado.');
  readonly actionsLabel = input('Ações');
  readonly addLabel = input('Adicionar item');
  readonly saveLabel = input('Salvar alteração');

  /** Larguras mínimas centralizadas: nunca comprimir uma coluna até quebrar letras. */
  private columnMinimum(column: DrxEditableTableColumn<T, D>): number {
    const key = column.key.toLowerCase();
    const label = column.label.toLowerCase();
    if (/action|acoes|ações/.test(key)) return 130;
    if (/description|descricao|descrição|composition|composicao|composição|supply|insumo|servico|serviço|item/.test(key)
        || /descrição|composição|insumo|serviço/.test(label)) return 320;
    if (/note|observ|especifica/.test(key + label)) return 190;
    if (/price|valor|discount|desconto|total|quant|quantity/.test(key + label)) return 155;
    if (/bdi/.test(key)) return 145;
    if (/unit|unidade|order|ordem/.test(key + label)) return 105;
    return column.editor && column.editor !== 'readonly' && column.editor !== 'none' ? 150 : 130;
  }

  /** Percentuais passam a ter um piso em pixels, evitando encolhimento em notebooks. */
  columnWidthPx(column: DrxEditableTableColumn<T, D>): number {
    const width = column.width?.trim();
    const minimum = this.columnMinimum(column);
    if (width) {
      const pixel = /^([\d.]+)px$/i.exec(width);
      if (pixel) return Math.max(minimum, Number(pixel[1]));
      const rem = /^([\d.]+)rem$/i.exec(width);
      if (rem) return Math.max(minimum, Number(rem[1]) * 16);
      const percent = /^([\d.]+)%$/.exec(width);
      if (percent) return Math.max(minimum, Math.round(Number(percent[1]) * 12));
    }
    return minimum;
  }

  readonly tableMinWidthPx = computed(() => this.columns().reduce(
    (total, column) => total + this.columnWidthPx(column), this.showActions() ? 150 : 0,
  ));

  readonly responsiveLayout =
    input<DrxEditableResponsiveLayout>('scroll');

  readonly rowAdded = output<T>();
  readonly rowChanged = output<DrxEditableRowChanged<T>>();
  readonly rowRemoved = output<DrxEditableRowRemoved<T>>();
  readonly committed = output<DrxEditableCommitResult<T>>();
  readonly duplicateFound = output<DrxEditableDuplicateEvent<T, D>>();
  readonly invalidCommit = output<DrxEditableValidationErrors>();
  readonly editStarted = output<T>();
  readonly editCancelled = output<void>();

  readonly editingKey = signal<DrxEditableTableKey | null>(null);
  readonly tableError = signal('');
  readonly validationAttempted = signal(false);

  readonly touchedColumns = signal<ReadonlySet<string>>(
    new Set<string>(),
  );

  readonly isEditing = computed(
    () => this.editingKey() !== null,
  );

  readonly validationErrors = computed(
    () => this.validate()(this.draft()),
  );

  readonly canCommit = computed(
    () =>
      this.editable() &&
      !this.busy() &&
      Object.keys(this.validationErrors()).length === 0,
  );

  readonly draftDirty = computed(() => {
    const draft = this.draft();
    const customCheck = this.isDraftEmpty();

    if (customCheck) {
      return !customCheck(draft);
    }

    return (
      JSON.stringify(draft) !==
      JSON.stringify(this.createDraft()())
    );
  });

  private readonly draftRow =
    viewChild<ElementRef<HTMLTableRowElement>>('draftRow');

  private readonly cellDefinitions =
    contentChildren<DrxEditableCellDefDirective<T, D>>(
      DrxEditableCellDefDirective,
      { descendants: true },
    );

  private readonly editorDefinitions =
    contentChildren<DrxEditableEditorDefDirective<T, D>>(
      DrxEditableEditorDefDirective,
      { descendants: true },
    );

  private readonly rowDetailsDefinition =
    contentChild<DrxEditableRowDetailsDefDirective<T>>(
      DrxEditableRowDetailsDefDirective,
    );

  private readonly rowActionsDefinition =
    contentChild<DrxEditableRowActionsDefDirective<T>>(
      DrxEditableRowActionsDefDirective,
    );

  readonly patchDraftContext = (
    changes: Partial<D>,
  ): void => this.patchDraft(changes);

  cellTemplate(
    columnKey: string,
  ): DrxEditableCellDefDirective<T, D> | undefined {
    return this.cellDefinitions().find(
      (definition) =>
        definition.columnKey() === columnKey,
    );
  }

  editorTemplate(
    columnKey: string,
  ): DrxEditableEditorDefDirective<T, D> | undefined {
    return this.editorDefinitions().find(
      (definition) =>
        definition.columnKey() === columnKey,
    );
  }

  rowDetailsTemplate():
    | DrxEditableRowDetailsDefDirective<T>
    | undefined {
    return this.rowDetailsDefinition();
  }

  rowActionsTemplate():
    | DrxEditableRowActionsDefDirective<T>
    | undefined {
    return this.rowActionsDefinition();
  }

  renderedColumnCount(): number {
    return (
      this.columns().length +
      (this.showActions() ? 1 : 0)
    );
  }

  isEditingRow(row: T): boolean {
    return (
      this.editingKey() === this.rowKey()(row)
    );
  }

  patchDraft(changes: Partial<D>): void {
    this.tableError.set('');

    this.draft.update((current) => ({
      ...current,
      ...changes,
    }));
  }

  markColumnTouched(
    columnKey: string,
    event?: FocusEvent,
  ): void {
    const cell =
      event?.currentTarget as HTMLElement | null;

    const nextTarget =
      event?.relatedTarget as Node | null;

    if (
      cell &&
      nextTarget &&
      cell.contains(nextTarget)
    ) {
      return;
    }

    this.touchedColumns.update((current) => {
      if (current.has(columnKey)) {
        return current;
      }

      const next = new Set(current);
      next.add(columnKey);

      return next;
    });
  }

  visibleColumnErrors(
    columnKey: string,
  ): readonly string[] {
    if (
      !this.validationAttempted() &&
      !this.touchedColumns().has(columnKey)
    ) {
      return [];
    }

    return this.columnErrors(columnKey);
  }

  startEditing(row: T): void {
    if (
      !this.editable() ||
      this.busy() ||
      !this.canEditRow()(row)
    ) {
      return;
    }

    this.tableError.set('');
    this.resetValidationState();

    this.editingKey.set(
      this.rowKey()(row),
    );

    this.draft.set(
      this.toDraft()(row),
    );

    this.editStarted.emit(row);

    this.focusFirstEditor();
  }

  cancelEditing(): void {
    if (
      !this.isEditing() &&
      !this.draftDirty()
    ) {
      return;
    }

    this.resetDraft();
    this.editCancelled.emit();
  }

  async remove(row: T): Promise<void> {
    if (
      !this.editable() ||
      this.busy() ||
      !this.canRemoveRow()(row)
    ) {
      return;
    }

    const confirmRemove =
      this.confirmRemove();

    if (
      confirmRemove &&
      !(await confirmRemove(row))
    ) {
      return;
    }

    const currentRows = this.rows();
    const key = this.rowKey()(row);

    const index = currentRows.findIndex(
      (current) =>
        this.rowKey()(current) === key,
    );

    if (index < 0) {
      return;
    }

    this.rows.set(
      currentRows.filter(
        (_, currentIndex) =>
          currentIndex !== index,
      ),
    );

    this.expandedRowKeys.update(keys => keys.filter(value => value !== key));
    const treePrefix = JSON.stringify([key]).slice(0, -1) + ',';
    this.expandedTreeKeys.update(keys => keys.filter(value => !value.startsWith(treePrefix)));

    this.rowRemoved.emit({
      row,
      index,
    });

    if (this.editingKey() === key) {
      this.resetDraft();
    }
  }

  commitDraft(): void {
    this.validationAttempted.set(true);

    const errors =
      this.validationErrors();

    if (!this.canCommit()) {
      this.invalidCommit.emit(errors);
      this.focusFirstInvalidEditor(errors);
      return;
    }

    const draft = this.draft();
    const currentRows = this.rows();
    const editingKey = this.editingKey();

    const editingIndex =
      editingKey === null
        ? -1
        : currentRows.findIndex(
          (row) =>
            this.rowKey()(row) ===
            editingKey,
        );

    const duplicate =
      this.findDuplicate()?.(
        currentRows,
        draft,
      );

    const duplicateIndex = duplicate
      ? currentRows.findIndex(
        (row) =>
          this.rowKey()(row) ===
          this.rowKey()(duplicate),
      )
      : -1;

    const duplicatesAnotherRow =
      duplicateIndex >= 0 &&
      duplicateIndex !== editingIndex;

    if (
      duplicatesAnotherRow &&
      this.duplicateStrategy() !== 'allow'
    ) {
      const strategy =
        this.duplicateStrategy();

      this.duplicateFound.emit({
        existing: duplicate!,
        draft,
        strategy,
      });

      if (
        strategy === 'reject' ||
        editingIndex >= 0
      ) {
        this.tableError.set(
          this.duplicateErrorText(),
        );

        this.focusFirstEditor();
        return;
      }

      const updater =
        strategy === 'merge' &&
        this.mergeRow()
          ? this.mergeRow()!
          : this.updateRow();

      const nextRow = updater(
        duplicate!,
        draft,
      );

      this.replaceRow(
        duplicateIndex,
        nextRow,
        strategy === 'merge'
          ? 'merged'
          : 'replaced',
      );

      return;
    }

    if (editingIndex >= 0) {
      const nextRow =
        this.updateRow()(
          currentRows[editingIndex],
          draft,
        );

      this.replaceRow(
        editingIndex,
        nextRow,
        'updated',
      );

      return;
    }

    const nextRow =
      this.createRow()(draft);

    const index =
      currentRows.length;

    this.rows.set([
      ...currentRows,
      nextRow,
    ]);

    this.rowAdded.emit(nextRow);

    this.committed.emit({
      row: nextRow,
      mode: 'inserted',
      index,
    });

    this.resetDraft(true);
  }

  handleDraftKeydown(
    event: KeyboardEvent,
  ): void {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      !this.editable() ||
      this.busy()
    ) {
      return;
    }

    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    /*
     * Enquanto um autocomplete está com sua lista aberta,
     * ele é responsável pelo Enter.
     */
    if (
      target.closest(
        '[aria-expanded="true"]',
      )
    ) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();

      this.cancelEditing();
      return;
    }

    if (
      event.key !== 'Enter' ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    const commit = target.closest(
      '[drxEditableCommitOnEnter]',
    );

    const advance = target.closest(
      '[drxEditableNextOnEnter]',
    );

    if (!commit && !advance) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (
      commit ||
      !this.focusNextEditor(target)
    ) {
      this.commitDraft();
    }
  }

  displayValue(
    row: T,
    column: DrxEditableTableColumn<T, D>,
  ): string {
    if (column.display) {
      return column.display(row);
    }

    const value =
      column.value(row);

    return value === null ||
    value === undefined ||
    value === ''
      ? '-'
      : String(value);
  }

  draftValue(
    column: DrxEditableTableColumn<T, D>,
  ): unknown {
    if (column.draftValue) {
      return column.draftValue(
        this.draft(),
      );
    }

    const field =
      column.draftField ??
      column.key;

    return (
      (
        this.draft() as Record<
          string,
          unknown
        >
      )[field] ?? ''
    );
  }

  columnErrors(
    columnKey: string,
  ): readonly string[] {
    const error =
      this.validationErrors()[
        columnKey
        ];

    if (!error) {
      return [];
    }

    return typeof error === 'string'
      ? [error]
      : error;
  }

  updateDefaultEditor(
    column: DrxEditableTableColumn<T, D>,
    event: Event,
  ): void {
    const inputElement =
      event.target as HTMLInputElement;

    const field =
      column.draftField ??
      column.key;

    const value =
      column.editor === 'number'
        ? this.parseNullableNumber(
          inputElement.value,
        )
        : inputElement.value;

    this.patchDraft({
      [field]: value,
    } as Partial<D>);
  }

  isLastEditableColumn(
    column: DrxEditableTableColumn<T, D>,
  ): boolean {
    const editableColumns =
      this.columns().filter(
        (current) =>
          current.editor !== 'none' &&
          current.editor !== 'readonly',
      );

    return (
      editableColumns.at(-1)?.key ===
      column.key
    );
  }

  isFirstEditableColumn(
    column: DrxEditableTableColumn<T, D>,
  ): boolean {
    const editableColumns =
      this.columns().filter(
        (current) =>
          current.editor !== 'none' &&
          current.editor !== 'readonly',
      );

    return (
      editableColumns[0]?.key ===
      column.key
    );
  }

  private replaceRow(
    index: number,
    current: T,
    mode:
      | 'updated'
      | 'replaced'
      | 'merged',
  ): void {
    const currentRows = this.rows();
    const previous =
      currentRows[index];

    this.rows.set(
      currentRows.map(
        (row, currentIndex) =>
          currentIndex === index
            ? current
            : row,
      ),
    );

    this.rowChanged.emit({
      previous,
      current,
      index,
    });

    this.committed.emit({
      row: current,
      mode,
      index,
    });

    /*
     * Atualização de uma linha existente encerra a edição
     * sem jogar o foco automaticamente para a linha de inclusão.
     *
     * Insert / replace / merge continuam preparando a linha
     * para um novo lançamento.
     */
    this.resetDraft(
      mode !== 'updated',
    );
  }

  private resetDraft(
    refocus = false,
  ): void {
    this.tableError.set('');
    this.editingKey.set(null);

    this.resetValidationState();

    this.draft.set(
      this.createDraft()(),
    );

    if (refocus) {
      this.focusFirstEditor();
    }
  }

  private resetValidationState(): void {
    this.validationAttempted.set(false);

    this.touchedColumns.set(
      new Set<string>(),
    );
  }

  private focusFirstInvalidEditor(
    errors: DrxEditableValidationErrors,
  ): void {
    const firstInvalidKey =
      this.columns().find(
        (column) =>
          errors[column.key],
      )?.key;

    if (!firstInvalidKey) {
      this.focusFirstEditor();
      return;
    }

    queueMicrotask(() => {
      const cell = [
        ...(this.draftRow()
          ?.nativeElement.querySelectorAll<HTMLElement>(
            '[data-column-key]',
          ) ?? []),
      ].find(
        (element) =>
          element.dataset[
            'columnKey'
            ] === firstInvalidKey,
      );

      this.resolveFocusable(
        cell,
      )?.focus();
    });
  }

  private focusFirstEditor(): void {
    queueMicrotask(() => {
      const row =
        this.draftRow()?.nativeElement;

      const marked =
        row?.querySelector<HTMLElement>(
          '[drxEditableAutofocus]',
        );

      const fallback =
        row?.querySelector<HTMLElement>(
          'input:not([readonly]):not([disabled]), ' +
          'select:not([disabled]), ' +
          'textarea:not([readonly]):not([disabled]), ' +
          'button:not([disabled]), ' +
          '[tabindex]:not([tabindex="-1"])',
        );

      this.resolveFocusable(
        marked ?? fallback,
      )?.focus();
    });
  }

  private focusNextEditor(
    target: HTMLElement,
  ): boolean {
    const row =
      this.draftRow()?.nativeElement;

    if (!row) {
      return false;
    }

    const currentCell =
      target.closest<HTMLElement>(
        '[data-column-key]',
      );

    const cells = Array.from(
      row.children,
    ).filter(
      (
        element,
      ): element is HTMLElement =>
        element instanceof HTMLElement &&
        element.hasAttribute(
          'data-column-key',
        ),
    );

    const currentIndex =
      currentCell
        ? cells.indexOf(currentCell)
        : -1;

    if (currentIndex < 0) {
      return false;
    }

    for (
      const cell of cells.slice(
      currentIndex + 1,
    )
      ) {
      const editor =
        this.resolveFocusable(cell);

      if (editor) {
        editor.focus();
        return true;
      }
    }

    return false;
  }

  private resolveFocusable(
    element:
      | HTMLElement
      | null
      | undefined,
  ): HTMLElement | null {
    if (!element) {
      return null;
    }

    if (
      element.matches(
        'input, select, textarea, button, [tabindex]',
      )
    ) {
      return element;
    }

    return element.querySelector<HTMLElement>(
      'input:not([disabled]), ' +
      'select:not([disabled]), ' +
      'textarea:not([disabled]), ' +
      'button:not([disabled]), ' +
      '[tabindex]:not([tabindex="-1"])',
    );
  }

  private parseNullableNumber(
    value: string,
  ): number | null {
    const normalized = value
      .trim()
      .replace(/\s/g, '')
      .replace(',', '.');

    if (!normalized) {
      return null;
    }

    const parsed =
      Number(normalized);

    return Number.isFinite(parsed)
      ? parsed
      : null;
  }
}
