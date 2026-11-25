import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DrxBreadcrumbComponent } from './breadcrumb.component';

describe('DrxBreadcrumbComponent', () => {
  it('mostra links ancestrais e aria-current no último item', async () => {
    await TestBed.configureTestingModule({ imports: [DrxBreadcrumbComponent], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(DrxBreadcrumbComponent);
    fixture.componentRef.setInput('items', [
      { label: 'Hub', route: '/hub' }, { label: 'Obras', route: '/hub/obras' }, { label: 'Requisição de Materiais' },
    ]);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('a')).toHaveLength(2);
    expect(element.querySelector('[aria-current="page"]')?.textContent).toContain('Requisição de Materiais');
  });
});
