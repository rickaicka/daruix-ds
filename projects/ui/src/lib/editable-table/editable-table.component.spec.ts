import { Component } from '@angular/core';
import { DrxEditableRowDetailsDefDirective, DrxEditableTreeCellDefDirective } from './editable-table.directives';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrxEditableTableComponent } from './editable-table.component';
import type { DrxEditableTreeNode, DrxEditableTableColumn, DrxEditableValidationErrors } from './editable-table.types';
import { beforeEach, describe, expect, it } from 'vitest';

interface TestRow {
  id: number;
  name: string;
  quantity: number;
}

interface TestDraft {
  name: string;
  quantity: number | null;
}

describe('DrxEditableTableComponent', () => {
  let fixture: ComponentFixture<DrxEditableTableComponent<TestRow, TestDraft>>;
  let component: DrxEditableTableComponent<TestRow, TestDraft>;

  const createDraft = (): TestDraft => ({ name: '', quantity: null });
  const columns: readonly DrxEditableTableColumn<TestRow, TestDraft>[] = [
    {
      key: 'name',
      label: 'Nome',
      value: (row) => row.name,
      editor: 'text',
    },
    {
      key: 'quantity',
      label: 'Quantidade',
      value: (row) => row.quantity,
      editor: 'number',
    },
  ];
  const validate = (draft: TestDraft): DrxEditableValidationErrors => {
    const errors: Record<string, string> = {};

    if (!draft.name.trim()) {
      errors['name'] = 'Informe o nome.';
    }

    if (draft.quantity === null || draft.quantity <= 0) {
      errors['quantity'] = 'Informe a quantidade.';
    }

    return errors;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrxEditableTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DrxEditableTableComponent<TestRow, TestDraft>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('rows', []);
    fixture.componentRef.setInput('draft', createDraft());
    fixture.componentRef.setInput('rowKey', (row: TestRow) => row.id);
    fixture.componentRef.setInput('createDraft', createDraft);
    fixture.componentRef.setInput(
      'toDraft',
      (row: TestRow): TestDraft => ({ name: row.name, quantity: row.quantity }),
    );
    fixture.componentRef.setInput(
      'createRow',
      (draft: TestDraft): TestRow => ({
        id: 2,
        name: draft.name,
        quantity: draft.quantity!,
      }),
    );
    fixture.componentRef.setInput(
      'updateRow',
      (row: TestRow, draft: TestDraft): TestRow => ({
        ...row,
        name: draft.name,
        quantity: draft.quantity!,
      }),
    );
    fixture.componentRef.setInput('validate', validate);
    fixture.detectChanges();
  });

  it('inserts a valid draft and resets the editor', () => {
    component.draft.set({ name: 'Cimento', quantity: 2 });

    component.commitDraft();

    expect(component.rows()).toEqual([{ id: 2, name: 'Cimento', quantity: 2 }]);
    expect(component.draft()).toEqual(createDraft());
  });

  it('keeps an invalid draft open and emits its errors', () => {
    let emittedErrors: DrxEditableValidationErrors = {};
    component.invalidCommit.subscribe((errors) => (emittedErrors = errors));

    component.commitDraft();

    expect(emittedErrors['name']).toBe('Informe o nome.');
    expect(component.rows()).toEqual([]);
  });

  it('does not show validation messages before the user interacts with the draft', () => {
    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('.drx-editable-table__field-error');

    expect(component.validationErrors()['name']).toBe('Informe o nome.');
    expect(component.validationErrors()['quantity']).toBe('Informe a quantidade.');
    expect(errors.length).toBe(0);
  });

  it('shows only the touched column error before the first commit attempt', () => {
    component.markColumnTouched('name');
    fixture.detectChanges();

    const errors = [
      ...fixture.nativeElement.querySelectorAll('.drx-editable-table__field-error'),
    ].map((element: HTMLElement) => element.textContent?.trim());

    expect(errors).toEqual(['Informe o nome.']);
    expect(component.visibleColumnErrors('quantity')).toEqual([]);
  });

  it('shows all validation errors after an invalid commit attempt', () => {
    component.commitDraft();
    fixture.detectChanges();

    const errors = [
      ...fixture.nativeElement.querySelectorAll('.drx-editable-table__field-error'),
    ].map((element: HTMLElement) => element.textContent?.trim());

    expect(errors).toContain('Informe o nome.');
    expect(errors).toContain('Informe a quantidade.');
  });

  it('edits the existing row in place and exits row editing', () => {
    const existing: TestRow = {
      id: 1,
      name: 'Areia',
      quantity: 1,
    };

    component.rows.set([existing]);

    fixture.detectChanges();

    component.startEditing(existing);

    fixture.detectChanges();

    const editingRow = fixture.nativeElement.querySelector(
      '.drx-editable-table__draft--editing',
    ) as HTMLTableRowElement | null;

    const insertionRows = fixture.nativeElement.querySelectorAll(
      '.drx-editable-table__draft:not(.drx-editable-table__draft--editing)',
    );

    expect(editingRow).not.toBeNull();

    expect(insertionRows.length).toBe(0);

    component.patchDraft({
      quantity: 3,
    });

    component.commitDraft();

    fixture.detectChanges();

    expect(component.rows()).toEqual([
      {
        id: 1,
        name: 'Areia',
        quantity: 3,
      },
    ]);

    expect(component.editingKey()).toBeNull();

    expect(fixture.nativeElement.querySelector('.drx-editable-table__draft--editing')).toBeNull();
  });

  it('rejects a duplicate according to the configured strategy', () => {
    const existing: TestRow = { id: 1, name: 'Areia', quantity: 1 };
    component.rows.set([existing]);
    fixture.componentRef.setInput('findDuplicate', (rows: readonly TestRow[], draft: TestDraft) =>
      rows.find((row) => row.name === draft.name),
    );
    component.draft.set({ name: 'Areia', quantity: 5 });

    component.commitDraft();

    expect(component.rows()).toEqual([existing]);
    expect(component.tableError()).toBeTruthy();
  });

  it('replaces a duplicate when requested', () => {
    const existing: TestRow = { id: 1, name: 'Areia', quantity: 1 };
    component.rows.set([existing]);
    fixture.componentRef.setInput('duplicateStrategy', 'replace');
    fixture.componentRef.setInput('findDuplicate', (rows: readonly TestRow[], draft: TestDraft) =>
      rows.find((row) => row.name === draft.name),
    );
    component.draft.set({ name: 'Areia', quantity: 5 });

    component.commitDraft();

    expect(component.rows()).toEqual([{ id: 1, name: 'Areia', quantity: 5 }]);
  });

  it('removes a row and reports its original index', () => {
    const existing: TestRow = { id: 1, name: 'Areia', quantity: 1 };
    component.rows.set([existing]);
    let removedIndex = -1;
    component.rowRemoved.subscribe(({ index }) => (removedIndex = index));

    component.remove(existing);

    expect(component.rows()).toEqual([]);
    expect(removedIndex).toBe(0);
  });

  it('keeps the row when removal confirmation is rejected', async () => {
    const existing: TestRow = { id: 1, name: 'Areia', quantity: 1 };
    component.rows.set([existing]);
    fixture.componentRef.setInput('confirmRemove', async () => false);

    await component.remove(existing);

    expect(component.rows()).toEqual([existing]);
  });

  it('advances on Enter and commits only from the last editor', () => {
    component.draft.set({ name: 'Cimento', quantity: 2 });
    fixture.detectChanges();
    const inputs = fixture.nativeElement.querySelectorAll(
      '.drx-editable-table__draft input:not([readonly])',
    ) as NodeListOf<HTMLInputElement>;

    inputs[0].focus();
    inputs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(document.activeElement).toBe(inputs[1]);
    expect(component.rows()).toEqual([]);

    inputs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(component.rows().length).toBe(1);
  });

  it('expands nested details without adding them to editable rows or changing the draft', () => {
    const root = { id: 1, name: 'Composição', quantity: 2 };
    const child: DrxEditableTreeNode = { key: 'child', label: 'Subcomposição',
      cells: { name: 'Subcomposição', quantity: 4 }, children: [
        { key: 'leaf', label: 'Insumo', cells: { name: 'Insumo', quantity: 8 } },
      ] };
    component.rows.set([root]);
    fixture.componentRef.setInput('rowChildren', () => [child]);
    fixture.componentRef.setInput('treeRowLabel', (row: TestRow) => row.name);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.drx-editable-table__expand') as HTMLButtonElement;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelectorAll('.drx-editable-table__tree-row').length).toBe(1);
    const entry = component.visibleTreeRows().get(root.id)![0];
    component.toggleTreeExpansion(root, entry);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.drx-editable-table__tree-row').length).toBe(2);
    expect(component.rows()).toEqual([root]);
    expect(component.draft()).toEqual(createDraft());
    component.toggleRowExpansion(root);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.drx-editable-table__tree-row').length).toBe(0);
    component.toggleRowExpansion(root);
    expect(component.visibleTreeRows().get(root.id)?.length).toBe(2);
  });

  it('keeps identical child keys independent across roots and supports read-only tables without actions', () => {
    const first = { id: 1, name: 'Primeira', quantity: 1 };
    const second = { id: 2, name: 'Segunda', quantity: 1 };
    component.rows.set([first, second]);
    fixture.componentRef.setInput('editable', false);
    fixture.componentRef.setInput('showActions', false);
    fixture.componentRef.setInput('rowChildren', () => [{ key: 'same', label: 'Grupo', cells: {},
      children: [{ key: 'leaf', label: 'Folha', cells: {} }] }]);
    component.toggleRowExpansion(first);
    component.toggleRowExpansion(second);
    const entry = component.visibleTreeRows().get(first.id)![0];
    component.toggleTreeExpansion(first, entry);
    fixture.detectChanges();
    expect(component.visibleTreeRows().get(first.id)?.length).toBe(2);
    expect(component.visibleTreeRows().get(second.id)?.length).toBe(1);
    for (const row of fixture.nativeElement.querySelectorAll('.drx-editable-table__tree-row')) {
      expect(row.children.length).toBe(columns.length);
    }
  });

  it('reports lazy expansion and uses the actual number of columns for status rows', () => {
    const root = { id: 1, name: 'Carregar', quantity: 1 };
    component.rows.set([root]);
    fixture.componentRef.setInput('rowChildren', () => []);
    fixture.componentRef.setInput('isRowExpandable', () => true);
    fixture.componentRef.setInput('rowChildrenStatus', () => 'Carregando...');
    let expanded = false;
    component.rowExpansionChange.subscribe(event => expanded = event.expanded);
    component.toggleRowExpansion(root);
    fixture.detectChanges();
    expect(expanded).toBe(true);
    const status = fixture.nativeElement.querySelector('.drx-editable-table__tree-status td');
    expect(status.getAttribute('colspan')).toBe(String(columns.length + 1));
    expect(status.textContent).toContain('Carregando');
  });

  it('preserves root expansion after editing a quantity', () => {
    const root = { id: 1, name: 'Composição', quantity: 1 };
    component.rows.set([root]);
    fixture.componentRef.setInput('rowChildren', (row: TestRow) => [
      { key: 'leaf', label: 'Insumo', cells: { name: 'Insumo', quantity: row.quantity * 3 } },
    ]);
    component.toggleRowExpansion(root);
    component.startEditing(root);
    component.patchDraft({ quantity: 5 });
    component.commitDraft();
    expect(component.isRowExpanded(component.rows()[0])).toBe(true);
    expect(component.visibleTreeRows().get(1)![0].node.cells['quantity']).toBe(15);
  });

});


@Component({
  standalone: true,
  imports: [DrxEditableTableComponent, DrxEditableTreeCellDefDirective, DrxEditableRowDetailsDefDirective],
  template: `
    <drx-editable-table [columns]="columns" [rows]="rows" [draft]="draft"
      [rowKey]="rowKey" [createDraft]="createDraft" [toDraft]="toDraft"
      [createRow]="createRow" [updateRow]="updateRow" [rowChildren]="children"
      [editable]="false">
      <ng-template drxEditableTreeCell="name" let-node let-row="row">
        <span class="custom-tree-cell">{{ row.name }} / {{ node.label }}</span>
      </ng-template>
      <ng-template drxEditableTreeCell="$actions" let-node let-row="row">
        <button class="custom-tree-action" (click)="selected = row.id + ':' + node.key">Selecionar</button>
      </ng-template>
      <ng-template drxEditableRowDetails let-row let-count="columnCount">
        <tr class="legacy-details"><td [attr.colspan]="count">{{ row.name }}</td></tr>
      </ng-template>
    </drx-editable-table>
  `,
})
class TreeTemplateHost {
  readonly columns: readonly DrxEditableTableColumn<TestRow, TestDraft>[] = [
    { key: 'name', label: 'Nome', value: row => row.name },
  ];
  readonly rows = [{ id: 1, name: 'Pai', quantity: 1 }];
  readonly draft: TestDraft = { name: '', quantity: null };
  readonly rowKey = (row: TestRow) => row.id;
  readonly createDraft = () => this.draft;
  readonly toDraft = (row: TestRow) => ({ name: row.name, quantity: row.quantity });
  readonly createRow = (draft: TestDraft) => ({ id: 2, name: draft.name, quantity: draft.quantity ?? 0 });
  readonly updateRow = (row: TestRow, draft: TestDraft) => ({ ...row, ...draft, quantity: draft.quantity ?? 0 });
  children: ((row: TestRow) => readonly DrxEditableTreeNode[]) | null = () => [
    { key: 'child', label: 'Filho', cells: { name: 'Filho' } },
  ];
  selected = '';
}

describe('DrxEditableTable projected tree templates', () => {
  it('passes the child and root to custom cells and actions', () => {
    const fixture = TestBed.createComponent(TreeTemplateHost);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.drx-editable-table__expand').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.custom-tree-cell').textContent).toContain('Pai / Filho');
    fixture.nativeElement.querySelector('.custom-tree-action').click();
    expect(fixture.componentInstance.selected).toBe('1:child');
    expect(fixture.nativeElement.querySelector('.legacy-details')).toBeNull();
  });

  it('keeps the existing details slot when tree inputs are not supplied', () => {
    const fixture = TestBed.createComponent(TreeTemplateHost);
    fixture.componentInstance.children = null;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.legacy-details td').getAttribute('colspan')).toBe('2');
    expect(fixture.nativeElement.querySelector('.drx-editable-table__expand')).toBeNull();
  });
});
