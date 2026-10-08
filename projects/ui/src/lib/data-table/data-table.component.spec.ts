import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrxDataTableComponent } from './data-table.component';
import type { DrxTableColumn } from './data-table.types';

interface TestRow {
  id: number;
  name: string;
}

describe('DrxDataTableComponent', () => {
  let fixture: ComponentFixture<DrxDataTableComponent<TestRow>>;
  let component: DrxDataTableComponent<TestRow>;

  const rows: readonly TestRow[] = [
    { id: 1, name: 'Primeiro' },
    { id: 2, name: 'Segundo' },
    { id: 3, name: 'Terceiro' },
  ];
  const columns: readonly DrxTableColumn<TestRow>[] = [
    { key: 'name', label: 'Nome', value: (row) => row.name },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrxDataTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DrxDataTableComponent<TestRow>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('rows', rows);
    fixture.componentRef.setInput('rowKey', (row: TestRow) => row.id);
    fixture.componentRef.setInput('searchable', false);
    fixture.componentRef.setInput('columnFilters', false);
    fixture.detectChanges();
  });

  it('renders the configured rows', () => {
    const renderedRows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(renderedRows.length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Primeiro');
  });

  it('can render all client rows without pagination', () => {
    fixture.componentRef.setInput('pageSize', 1);
    fixture.componentRef.setInput('pagination', false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(3);
    expect(fixture.nativeElement.querySelector('.drx-data-table__pagination')).toBeNull();
  });

  it('emits the selected row action', () => {
    fixture.componentRef.setInput('actions', [{ id: 'edit', label: 'Editar', icon: 'pencil' }]);
    fixture.detectChanges();

    let selectedId: number | null = null;
    component.rowAction.subscribe(({ row }) => (selectedId = row.id));
    fixture.nativeElement.querySelector('.drx-data-table__action').click();

    expect(selectedId).toBe(1);
  });

  it('keeps server rows untouched', () => {
    fixture.componentRef.setInput('mode', 'server');
    fixture.componentRef.setInput('pageSize', 1);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(3);
  });
});
