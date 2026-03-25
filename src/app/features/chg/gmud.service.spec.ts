import { TestBed, fakeAsync, tick, discardPeriodicTasks } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { GmudService } from './gmud.service';
import { environment } from '../../../environments/environment';

describe('GmudService', () => {
  let service: GmudService;
  let httpMock: HttpTestingController;
  const BASE = `${environment.apiBase}/changes`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [GmudService],
    });
    service = TestBed.inject(GmudService);
    httpMock = TestBed.inject(HttpTestingController);
    httpMock.expectOne(BASE).flush([]); // flush inicial do constructor
  });

  afterEach(() => {
    service.ngOnDestroy();
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ── normalize ────────────────────────────────────────────────────────────
  describe('normalize', () => {
    it('maps changeStatus to status', fakeAsync(() => {
      service.loadChanges();
      httpMock.expectOne(BASE).flush([{ id: '1', changeStatus: 'VALIDATED', title: 'T' }]);
      expect(service.changes()[0].status).toBe('VALIDATED');
      discardPeriodicTasks();
    }));

    it('uses status field when present', fakeAsync(() => {
      service.loadChanges();
      httpMock.expectOne(BASE).flush([{ id: '1', status: 'CREATED', title: 'T' }]);
      expect(service.changes()[0].status).toBe('CREATED');
      discardPeriodicTasks();
    }));

    it('defaults to DRAFT when no status field', fakeAsync(() => {
      service.loadChanges();
      httpMock.expectOne(BASE).flush([{ id: '1', title: 'T' }]);
      expect(service.changes()[0].status).toBe('DRAFT');
      discardPeriodicTasks();
    }));
  });

  // ── selectChange ─────────────────────────────────────────────────────────
  describe('selectChange', () => {
    it('ignores empty string', fakeAsync(() => {
      service.selectChange('');
      httpMock.expectNone(`${BASE}//status`);
      discardPeriodicTasks();
    }));

    it('ignores literal "undefined"', fakeAsync(() => {
      service.selectChange('undefined');
      httpMock.expectNone(`${BASE}/undefined/status`);
      discardPeriodicTasks();
    }));

    it('calls /status for valid UUID', fakeAsync(() => {
      const id = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
      service.selectChange(id);
      const req = httpMock.expectOne(`${BASE}/${id}/status`);
      req.flush({ changeId: id, changeStatus: 'CREATED', updatedAt: new Date().toISOString(), timeline: [] });
      expect(service.selectedChangeStatus()?.status).toBe('CREATED');
      discardPeriodicTasks();
    }));
  });

  // ── getChangeStatus ───────────────────────────────────────────────────────
  describe('getChangeStatus', () => {
    it('returns EMPTY for "null"', fakeAsync(() => {
      let emitted = false;
      service.getChangeStatus('null').subscribe(() => (emitted = true));
      expect(emitted).toBeFalse();
      discardPeriodicTasks();
    }));

    it('maps changeStatus from response', fakeAsync(() => {
      const id = 'valid-uuid-0001';
      let result: any;
      service.getChangeStatus(id).subscribe(r => (result = r));
      httpMock.expectOne(`${BASE}/${id}/status`).flush({
        changeId: id,
        changeStatus: 'PREPARED_FOR_DEPLOY',
        updatedAt: new Date().toISOString(),
        timeline: [],
      });
      expect(result.status).toBe('PREPARED_FOR_DEPLOY');
      discardPeriodicTasks();
    }));

    it('builds timeline when not returned by API', fakeAsync(() => {
      const id = 'valid-uuid-0002';
      let result: any;
      service.getChangeStatus(id).subscribe(r => (result = r));
      httpMock.expectOne(`${BASE}/${id}/status`).flush({
        changeId: id,
        changeStatus: 'VALIDATED',
        updatedAt: new Date().toISOString(),
      });
      expect(result.timeline.length).toBeGreaterThan(0);
      expect(result.timeline.some((t: any) => t.event === 'DRAFT')).toBeTrue();
      expect(result.timeline.some((t: any) => t.event === 'VALIDATED')).toBeTrue();
      discardPeriodicTasks();
    }));

    it('passes through log_change when present', fakeAsync(() => {
      const id = 'valid-uuid-0003';
      const logs = [{ timestamp: new Date().toISOString(), level: 'INFO', message: 'ok' }];
      let result: any;
      service.getChangeStatus(id).subscribe(r => (result = r));
      httpMock.expectOne(`${BASE}/${id}/status`).flush({
        changeId: id, changeStatus: 'CREATED',
        updatedAt: new Date().toISOString(), timeline: [], log_change: logs,
      });
      expect(result.log_change).toEqual(logs);
      discardPeriodicTasks();
    }));
  });

  // ── createChange ──────────────────────────────────────────────────────────
  describe('createChange', () => {
    it('sends POST and normalizes response', fakeAsync(() => {
      const payload = { title: 'T', description: 'D', componentId: 'c1', environment: 'DEV' as const, changeType: 'NORMAL' as const, requestBy: 'team' };
      let result: any;
      service.createChange(payload).subscribe(r => (result = r));
      httpMock.expectOne(BASE).flush({ id: 'new-1', ...payload, changeStatus: 'DRAFT' });
      httpMock.expectOne(BASE).flush([]); // reload após criação
      expect(result.status).toBe('DRAFT');
      discardPeriodicTasks();
    }));
  });

  // ── polling ───────────────────────────────────────────────────────────────
  describe('polling', () => {
    it('subscription is active after construction', () => {
      // Polling subscription should exist (ngOnDestroy stops it)
      expect((service as any).pollSubscription).toBeDefined();
    });

    it('stops polling after ngOnDestroy', () => {
      service.ngOnDestroy();
      expect((service as any).pollSubscription?.closed).toBeTrue();
    });
  });
});
