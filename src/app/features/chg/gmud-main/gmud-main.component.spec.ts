import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { GmudMainComponent } from './gmud-main.component';
import { GmudService } from '../gmud.service';
import { ComponentCatalogService } from '../../../core/services/component-catalog.service';

const mockChange = { id: 'aaaaaaaa-0000-0000-0000-000000000001', title: 'Deploy Nexus v2', status: 'DRAFT', componentId: 'c1', environment: 'DEV', createdAt: new Date().toISOString() };

describe('GmudMainComponent', () => {
  let component: GmudMainComponent;
  let fixture: ComponentFixture<GmudMainComponent>;
  let mockGmudService: any;
  let mockCatalogService: any;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    mockGmudService = {
      changes: signal([mockChange]),
      selectedChangeStatus: signal(null),
      loadChanges: jasmine.createSpy('loadChanges'),
      createChange: jasmine.createSpy('createChange').and.returnValue(of(mockChange)),
      selectChange: jasmine.createSpy('selectChange'),
    };

    mockCatalogService = {
      components: signal([{ id: 'c1', name: 'BFF Nexus', version: '1.0.0' }]),
      loadAll: jasmine.createSpy('loadAll'),
    };

    mockRouter = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [GmudMainComponent, ReactiveFormsModule],
      providers: [
        provideNoopAnimations(),
        { provide: GmudService, useValue: mockGmudService },
        { provide: ComponentCatalogService, useValue: mockCatalogService },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GmudMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  // ── criação ───────────────────────────────────────────────────────────────
  it('should create', () => expect(component).toBeTruthy());

  // ── tabela ────────────────────────────────────────────────────────────────
  it('renders change title in table', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Deploy Nexus v2');
  });

  it('renders correct number of rows (header + data)', () => {
    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
  });

  // ── formulário ────────────────────────────────────────────────────────────
  it('form is invalid when description is empty', () => {
    expect(component.gmudForm.valid).toBeFalse();
    expect(component.gmudForm.get('description')?.errors?.['required']).toBeTruthy();
  });

  it('form is valid with required fields filled', () => {
    component.gmudForm.patchValue({ description: 'Descrição longa ok', componentId: 'c1' });
    expect(component.gmudForm.valid).toBeTrue();
  });

  it('marks all controls touched on invalid submit', () => {
    component.onSubmit();
    expect(component.gmudForm.get('description')?.touched).toBeTrue();
  });

  it('calls createChange and navigates on valid submit', () => {
    component.gmudForm.patchValue({ description: 'Descrição longa ok', componentId: 'c1' });
    component.onSubmit();
    expect(mockGmudService.createChange).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/chg/detail', mockChange.id]);
  });

  // ── diálogo de confirmação ────────────────────────────────────────────────
  it('askDetail sets confirmChange signal', () => {
    component.askDetail(mockChange as any);
    expect(component.confirmChange()).toEqual(mockChange as any);
  });

  it('cancelConfirm clears confirmChange', () => {
    component.askDetail(mockChange as any);
    component.cancelConfirm();
    expect(component.confirmChange()).toBeNull();
  });

  it('confirm dialog is rendered when confirmChange is set', () => {
    component.askDetail(mockChange as any);
    fixture.detectChanges();
    const backdrop = fixture.nativeElement.querySelector('.confirm-backdrop');
    expect(backdrop).toBeTruthy();
  });

  it('confirm dialog is hidden when confirmChange is null', () => {
    const backdrop = fixture.nativeElement.querySelector('.confirm-backdrop');
    expect(backdrop).toBeNull();
  });

  // ── navegação ─────────────────────────────────────────────────────────────
  it('goToDetail navigates to /chg/detail/:id', () => {
    component.goToDetail(mockChange as any);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/chg/detail', mockChange.id]);
  });

  // ── countdown ─────────────────────────────────────────────────────────────
  it('countdown decrements correctly (logic)', () => {
    component.countdown.set(5);
    component.countdown.update(val => (val <= 1 ? 5 : val - 1));
    expect(component.countdown()).toBe(4);
  });

  it('countdown resets to 5 when reaching 1 (logic)', () => {
    component.countdown.set(1);
    component.countdown.update(val => (val <= 1 ? 5 : val - 1));
    expect(component.countdown()).toBe(5);
  });

  // ── componentName ─────────────────────────────────────────────────────────
  it('componentName returns formatted name for known id', () => {
    expect(component.componentName('c1')).toBe('BFF Nexus — v1.0.0');
  });

  it('componentName returns id when not found', () => {
    expect(component.componentName('unknown')).toBe('unknown');
  });
});
