import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { GmudDetailComponent } from './gmud-detail.component';
import { GmudService } from '../gmud.service';
import { ComponentCatalogService } from '../../../core/services/component-catalog.service';

const DRAFT_CHANGE   = { id: 'dddddddd-0000-0000-0000-000000000001', title: 'Deploy DRAFT', status: 'DRAFT',   componentId: 'c1', environment: 'DEV', changeType: 'NORMAL', requestBy: 'team', description: 'Desc', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), timeline: [{ event: 'DRAFT', timestamp: new Date().toISOString() }] };
const CREATED_CHANGE = { ...DRAFT_CHANGE, id: 'cccccccc-0000-0000-0000-000000000002', title: 'Deploy CREATED', status: 'CREATED' };

describe('GmudDetailComponent', () => {
  let component: GmudDetailComponent;
  let fixture: ComponentFixture<GmudDetailComponent>;
  let mockGmudService: any;
  let mockCatalogService: any;
  let mockRouter: jasmine.SpyObj<Router>;

  const setupWithChange = async (change: any) => {
    mockGmudService = {
      changes: signal([change]),
      selectedChangeStatus: signal({ changeId: change.id, status: change.status, timeline: change.timeline, log_change: [] }),
      selectChange: jasmine.createSpy('selectChange'),
      createSchedule: jasmine.createSpy('createSchedule').and.returnValue(of({})),
    };

    mockCatalogService = {
      components: signal([{ id: 'c1', name: 'MS Nexus', version: '2.0.0' }]),
    };

    mockRouter = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [GmudDetailComponent, ReactiveFormsModule],
      providers: [
        { provide: GmudService, useValue: mockGmudService },
        { provide: ComponentCatalogService, useValue: mockCatalogService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => change.id } } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GmudDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  afterEach(() => {
    fixture?.destroy();
    TestBed.resetTestingModule();
  });

  // ── criação ───────────────────────────────────────────────────────────────
  it('should create', async () => {
    await setupWithChange(CREATED_CHANGE);
    expect(component).toBeTruthy();
  });

  it('navigates to /chg when no id in route', async () => {
    await TestBed.configureTestingModule({
      imports: [GmudDetailComponent, ReactiveFormsModule],
      providers: [
        { provide: GmudService, useValue: { changes: signal([]), selectedChangeStatus: signal(null), selectChange: jasmine.createSpy() } },
        { provide: ComponentCatalogService, useValue: { components: signal([]) } },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } },
      ],
    }).compileComponents();
    const f = TestBed.createComponent(GmudDetailComponent);
    f.detectChanges();
    const router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    expect(router.navigate).toHaveBeenCalledWith(['/chg']);
    f.destroy();
  });

  // ── ngOnInit ──────────────────────────────────────────────────────────────
  it('sets change signal on init when found in service', async () => {
    await setupWithChange(CREATED_CHANGE);
    expect(component.change()).toEqual(CREATED_CHANGE as any);
  });

  it('calls selectChange on init', async () => {
    await setupWithChange(CREATED_CHANGE);
    expect(mockGmudService.selectChange).toHaveBeenCalledWith(CREATED_CHANGE.id);
  });

  // ── renderização ──────────────────────────────────────────────────────────
  it('renders change title', async () => {
    await setupWithChange(CREATED_CHANGE);
    expect(fixture.nativeElement.textContent).toContain('Deploy CREATED');
  });

  it('shows schedule form when status is DRAFT', async () => {
    await setupWithChange(DRAFT_CHANGE);
    const form = fixture.nativeElement.querySelector('.schedule-form');
    expect(form).toBeTruthy();
  });

  it('hides schedule form when status is not DRAFT', async () => {
    await setupWithChange(CREATED_CHANGE);
    const form = fixture.nativeElement.querySelector('.schedule-form');
    expect(form).toBeNull();
  });

  // ── timeline ──────────────────────────────────────────────────────────────
  it('shows timeline steps', async () => {
    await setupWithChange(CREATED_CHANGE);
    const steps = fixture.nativeElement.querySelectorAll('.tl-step');
    expect(steps.length).toBe(CREATED_CHANGE.timeline.length);
  });

  // ── collapse ──────────────────────────────────────────────────────────────
  it('timelineOpen starts true', async () => {
    await setupWithChange(CREATED_CHANGE);
    expect(component.timelineOpen()).toBeTrue();
  });

  it('toggles timeline collapsed', async () => {
    await setupWithChange(CREATED_CHANGE);
    component.timelineOpen.set(false);
    fixture.detectChanges();
    const stepper = fixture.nativeElement.querySelector('.timeline-stepper');
    expect(stepper).toBeNull();
  });

  it('logsOpen starts true', async () => {
    await setupWithChange(CREATED_CHANGE);
    expect(component.logsOpen()).toBeTrue();
  });

  // ── navegação ─────────────────────────────────────────────────────────────
  it('goBack navigates to /chg', async () => {
    await setupWithChange(CREATED_CHANGE);
    component.goBack();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/chg']);
  });

  // ── componentName ─────────────────────────────────────────────────────────
  it('componentName returns formatted name', async () => {
    await setupWithChange(CREATED_CHANGE);
    expect(component.componentName('c1')).toBe('MS Nexus — v2.0.0');
  });

  it('componentName returns raw id when not found', async () => {
    await setupWithChange(CREATED_CHANGE);
    expect(component.componentName('unknown')).toBe('unknown');
  });

  // ── submitSchedule ────────────────────────────────────────────────────────
  it('does not call createSchedule when form is invalid', async () => {
    await setupWithChange(DRAFT_CHANGE);
    component.submitSchedule(DRAFT_CHANGE.id);
    expect(mockGmudService.createSchedule).not.toHaveBeenCalled();
  });

  it('calls createSchedule with valid form', async () => {
    await setupWithChange(DRAFT_CHANGE);
    component.scheduleForm.setValue({ responsible: 'devops', start: '2026-04-01T10:00', end: '2026-04-01T12:00' });
    component.submitSchedule(DRAFT_CHANGE.id);
    expect(mockGmudService.createSchedule).toHaveBeenCalled();
  });
});
