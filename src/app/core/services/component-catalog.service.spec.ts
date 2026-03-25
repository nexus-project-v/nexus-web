import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentCatalogService } from './component-catalog.service';
import { environment } from '../../../environments/environment';

describe('ComponentCatalogService', () => {
  let service: ComponentCatalogService;
  let httpMock: HttpTestingController;
  const BASE = environment.componentsApi;

  const mockComponents = [
    { id: 'c1', name: 'BFF Nexus',    version: '1.0.0' },
    { id: 'c2', name: 'MS Nexus GMUD', version: '2.0.0' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ComponentCatalogService],
    });
    service = TestBed.inject(ComponentCatalogService);
    httpMock = TestBed.inject(HttpTestingController);
    httpMock.expectOne(BASE).flush(mockComponents); // flush do constructor
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => expect(service).toBeTruthy());

  // ── loadAll ───────────────────────────────────────────────────────────────
  it('populates components signal after load', () => {
    expect(service.components().length).toBe(2);
    expect(service.components()[0].name).toBe('BFF Nexus');
  });

  it('sets loading to false after load', () => {
    expect(service.loading()).toBeFalse();
  });

  it('sets error on HTTP failure', () => {
    service.loadAll();
    httpMock.expectOne(BASE).error(new ErrorEvent('network error'));
    expect(service.error()).toBe('Erro ao carregar componentes.');
    expect(service.loading()).toBeFalse();
  });

  // ── add ───────────────────────────────────────────────────────────────────
  it('add sends POST and reloads', () => {
    const newComp = { name: 'CI/CD Nexus', version: '3.0.0' };
    let result: any;
    service.add(newComp).subscribe(r => (result = r));

    const postReq = httpMock.expectOne(BASE);
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body).toEqual(newComp);
    postReq.flush({ id: 'c3', ...newComp });

    httpMock.expectOne(BASE).flush([...mockComponents, { id: 'c3', ...newComp }]);
    expect(result.id).toBe('c3');
  });

  // ── update ────────────────────────────────────────────────────────────────
  it('update sends PUT to correct URL and reloads', () => {
    const updated = { name: 'BFF Nexus v2', version: '1.1.0' };
    service.update('c1', updated).subscribe();

    const putReq = httpMock.expectOne(`${BASE}/c1`);
    expect(putReq.request.method).toBe('PUT');
    putReq.flush({ id: 'c1', ...updated });

    httpMock.expectOne(BASE).flush(mockComponents);
  });

  // ── remove ────────────────────────────────────────────────────────────────
  it('remove sends DELETE to correct URL and reloads', () => {
    service.remove('c1').subscribe();

    const delReq = httpMock.expectOne(`${BASE}/c1`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);

    httpMock.expectOne(BASE).flush([mockComponents[1]]);
  });
});
