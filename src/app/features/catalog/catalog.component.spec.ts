import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { CatalogComponent } from './catalog.component';
import { ComponentCatalogService, ComponentItem } from '../../core/services/component-catalog.service';

const mockComponents: ComponentItem[] = [
  { id: 'c1', name: 'BFF Nexus',    version: '1.0.0' },
  { id: 'c2', name: 'MS Nexus GMUD', version: '2.0.0' },
];

describe('CatalogComponent', () => {
  let component: CatalogComponent;
  let fixture: ComponentFixture<CatalogComponent>;
  let mockService: any;

  beforeEach(async () => {
    mockService = {
      components: signal(mockComponents),
      loading: signal(false),
      error: signal<string | null>(null),
      loadAll: jasmine.createSpy('loadAll'),
      add: jasmine.createSpy('add').and.returnValue(of({ id: 'c3', name: 'New', version: '1.0.0' })),
      update: jasmine.createSpy('update').and.returnValue(of({ id: 'c1', name: 'Updated', version: '1.1.0' })),
      remove: jasmine.createSpy('remove').and.returnValue(of(undefined)),
    };

    await TestBed.configureTestingModule({
      imports: [CatalogComponent, ReactiveFormsModule],
      providers: [{ provide: ComponentCatalogService, useValue: mockService }],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('should create', () => expect(component).toBeTruthy());

  // ── renderização ──────────────────────────────────────────────────────────
  it('renders component names from service', () => {
    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain('BFF Nexus');
    expect(text).toContain('MS Nexus GMUD');
  });

  // ── modal ─────────────────────────────────────────────────────────────────
  it('openCreate sets modalMode to create and opens modal', () => {
    component.openCreate();
    expect(component.modalMode()).toBe('create');
    expect(component.modalOpen()).toBeTrue();
  });

  it('openEdit sets modalMode to edit and patches form', () => {
    component.openEdit(mockComponents[0]);
    expect(component.modalMode()).toBe('edit');
    expect(component.editingId()).toBe('c1');
    expect(component.form.value.name).toBe('BFF Nexus');
    expect(component.modalOpen()).toBeTrue();
  });

  it('closeModal sets modalOpen to false', () => {
    component.openCreate();
    component.closeModal();
    expect(component.modalOpen()).toBeFalse();
  });

  // ── save ──────────────────────────────────────────────────────────────────
  it('save marks form touched when invalid', () => {
    component.openCreate();
    component.save();
    expect(component.form.touched).toBeTrue();
    expect(mockService.add).not.toHaveBeenCalled();
  });

  it('save calls add when mode is create', () => {
    component.openCreate();
    component.form.setValue({ name: 'New Comp', version: '1.0.0' });
    component.save();
    expect(mockService.add).toHaveBeenCalledWith({ name: 'New Comp', version: '1.0.0' });
    expect(component.modalOpen()).toBeFalse();
  });

  it('save calls update when mode is edit', () => {
    component.openEdit(mockComponents[0]);
    component.form.setValue({ name: 'BFF Nexus v2', version: '1.1.0' });
    component.save();
    expect(mockService.update).toHaveBeenCalledWith('c1', { name: 'BFF Nexus v2', version: '1.1.0' });
    expect(component.modalOpen()).toBeFalse();
  });

  it('save sets saving to false on error', () => {
    mockService.add.and.returnValue(throwError(() => new Error('fail')));
    component.openCreate();
    component.form.setValue({ name: 'X', version: '1.0.0' });
    component.save();
    expect(component.saving()).toBeFalse();
  });

  // ── delete ────────────────────────────────────────────────────────────────
  it('confirmDelete sets deleteTarget', () => {
    component.confirmDelete(mockComponents[0]);
    expect(component.deleteTarget()).toEqual(mockComponents[0]);
  });

  it('doDelete calls remove and clears deleteTarget', () => {
    component.confirmDelete(mockComponents[0]);
    component.doDelete();
    expect(mockService.remove).toHaveBeenCalledWith('c1');
    expect(component.deleteTarget()).toBeNull();
  });

  it('doDelete does nothing when deleteTarget is null', () => {
    component.doDelete();
    expect(mockService.remove).not.toHaveBeenCalled();
  });
});
