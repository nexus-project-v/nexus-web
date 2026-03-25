import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { StatusBadgeComponent } from './status-badge.component';

describe('StatusBadgeComponent', () => {
  let component: StatusBadgeComponent;
  let fixture: ComponentFixture<StatusBadgeComponent>;

  function create(variant: string, label?: string): void {
    fixture = TestBed.createComponent(StatusBadgeComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('variant', variant);
    if (label !== undefined) {
      fixture.componentRef.setInput('label', label);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusBadgeComponent],
    }).compileComponents();
  });

  it('should create', () => {
    create('Criado');
    expect(component).toBeTruthy();
  });

  it('should render the label text', () => {
    create('Pago', 'Pago');
    const span = fixture.debugElement.query(By.css('.badge'));
    expect(span.nativeElement.textContent.trim()).toBe('Pago');
  });

  it('should apply green style for "CONFIRMED" variant', () => {
    create('CONFIRMED');
    const style = component.style();
    expect(style).toContain('#f0fdf4');
    expect(style).toContain('#16a34a');
  });

  it('should apply red style for "CANCELLED" variant', () => {
    create('CANCELLED');
    const style = component.style();
    expect(style).toContain('#fef2f2');
    expect(style).toContain('#dc2626');
  });

  it('should apply blue style for "Aprovado" variant', () => {
    create('Aprovado');
    const style = component.style();
    expect(style).toContain('#eff6ff');
    expect(style).toContain('#2563eb');
  });

  it('should apply orange style for "Em Análise" variant', () => {
    create('Em Análise');
    const style = component.style();
    expect(style).toContain('#fffbeb');
    expect(style).toContain('#b45309');
  });

  it('should apply red style for "Emergencial" CHG type', () => {
    create('Emergencial');
    const style = component.style();
    expect(style).toContain('#fef2f2');
    expect(style).toContain('#dc2626');
  });

  it('should apply orange style for "Alto" impact', () => {
    create('Alto');
    const style = component.style();
    expect(style).toContain('#fff7ed');
    expect(style).toContain('#c2410c');
  });

  it('should apply red style for "Crítico" impact', () => {
    create('Crítico');
    const style = component.style();
    expect(style).toContain('#fef2f2');
    expect(style).toContain('#dc2626');
  });

  it('should fall back to a neutral grey style for an unknown variant', () => {
    create('UnknownVariant');
    const style = component.style();
    expect(style).toContain('#f3f4f6');
    expect(style).toContain('#374151');
  });

  it('should render a <span> with class "badge"', () => {
    create('Rascunho', 'Rascunho');
    const span = fixture.debugElement.query(By.css('span.badge'));
    expect(span).toBeTruthy();
  });

  it('should update style when variant input changes', () => {
    create('CONFIRMED');
    const greenStyle = component.style();

    fixture.componentRef.setInput('variant', 'CANCELLED');
    fixture.detectChanges();
    const redStyle = component.style();

    expect(greenStyle).not.toBe(redStyle);
    expect(redStyle).toContain('#dc2626');
  });
});
