import { Injectable, signal, computed, inject, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, interval, Subscription, tap, map, EMPTY } from 'rxjs';
import { Change, ChangeStatusResponse, ChangeTimeline, KafkaLog, Scheduled, CreateScheduledRequest } from '../../shared/models/gmud.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GmudService implements OnDestroy {
  private http = inject(HttpClient);
  
  // Use environment.apiBase for flexible pointing
  private readonly BASE = `${environment.apiBase}/changes`;
  private readonly BASE_LOG = `${environment.apiBase}/change-logs`;
  private readonly BASE_LOG_STATUS = `${environment.apiBase}/change-status`;
  
  private _changes = signal<Change[]>([]);
  public changes = computed(() => this._changes());
  
  private _selectedChangeStatus = signal<ChangeStatusResponse | null>(null);
  public selectedChangeStatus = computed(() => this._selectedChangeStatus());
  private _changeTimeline = signal<ChangeTimeline[]>([]);
  public changeTimeline = computed(() => this._changeTimeline());
  private _selectedId = signal<string | null>(null);

  private pollSubscription?: Subscription;

  constructor() {
    this.loadChanges();
    this.startPolling();
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  loadChanges() {
    this.http.get<any>(this.BASE).pipe(
      map(res => {
        const list: any[] = Array.isArray(res) ? res : (res?.content ?? res?.data ?? []);
        return list.map(this.normalize);
      })
    ).subscribe(changes => this._changes.set(changes));
  }

  createChange(payload: any): Observable<Change> {
    return this.http.post<any>(this.BASE, payload).pipe(
      map(res => this.normalize(res)),
      tap(change => {
        this._changes.update(list => {
          const exists = list.find(c => c.id === change.id);
          return exists
            ? list.map(c => c.id === change.id ? change : c)
            : [...list, change];
        });
        this.loadChanges();
      })
    );
  }

  private normalize = (raw: any): Change => ({
    ...raw,
    status: raw.status ?? raw.changeStatus ?? raw.change_status ?? 'DRAFT',
  });

  getChangeStatus(id: string): Observable<ChangeStatusResponse> {
    if (!id || id === 'undefined' || id === 'null') return EMPTY;
    return this.http.get<any>(`${this.BASE_LOG_STATUS}/${id}`).pipe(
      map(res => {
        const currentStatus = res.status ?? res.changeStatus ?? res.currentStatus ?? 'DRAFT';
        const timeline = res.timeline ?? res.history ?? this.buildTimeline(res, currentStatus);
        const log_change: KafkaLog[] = res.log_change ?? [];
        return {
          ...res,
          changeId: res.changeId ?? res.id ?? id,
          status: currentStatus,
          timeline,
          log_change,
        } as ChangeStatusResponse;
      }),
      tap(status => this._selectedChangeStatus.set(status))
    );
  }

  private buildTimeline(res: any, currentStatus: string): { event: string; timestamp: string }[] {
    const progression = ['DRAFT', 'VALIDATED', 'PREPARED_FOR_DEPLOY', 'CREATED'];
    const idx = progression.indexOf(currentStatus);
    const reached = idx >= 0 ? progression.slice(0, idx + 1) : [currentStatus];
    const ts = res.updatedAt ?? res.createdAt ?? new Date().toISOString();
    return reached.map((event, i) => ({
      event,
      timestamp: i < reached.length - 1 ? (res.createdAt ?? ts) : ts,
    }));
  }

  private startPolling() {
    this.pollSubscription = interval(5000)
      .subscribe(() => {
        this.loadChanges();
        const id = this._selectedId();
        if (id) {
          this.getChangeStatus(id).subscribe();
          this.getChangeTimeline(id).subscribe();
        }
      });
  }

  private stopPolling() {
    this.pollSubscription?.unsubscribe();
  }

  getChangeTimeline(changeId: string): Observable<ChangeTimeline[]> {
    if (!changeId || changeId === 'undefined' || changeId === 'null') return EMPTY;
    return this.http.get<ChangeTimeline[]>(`${this.BASE_LOG}?changeId=${changeId}`).pipe(
      tap(data => this._changeTimeline.set(Array.isArray(data) ? data : []))
    );
  }

  selectChange(id: string) {
    if (!id || id === 'undefined') return;
    this._selectedId.set(id);
    this.getChangeStatus(id).subscribe();
    this.getChangeTimeline(id).subscribe();
  }

  createSchedule(payload: CreateScheduledRequest): Observable<Scheduled> {
    return this.http.post<Scheduled>(`${environment.apiBase}/scheduleds`, payload).pipe(
      tap(() => this.loadChanges())
    );
  }
}
