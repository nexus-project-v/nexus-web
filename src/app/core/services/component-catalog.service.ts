import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ComponentItem {
  id: string;
  name: string;
  version: string;
}

export type ComponentItemForm = Omit<ComponentItem, 'id'>;

@Injectable({ providedIn: 'root' })
export class ComponentCatalogService {
  private http = inject(HttpClient);
  private readonly BASE = environment.componentsApi;

  readonly components = signal<ComponentItem[]>([]);
  readonly loading    = signal(false);
  readonly error      = signal<string | null>(null);

  constructor() {
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<ComponentItem[]>(this.BASE).subscribe({
      next: (data) => { this.components.set(data); this.loading.set(false); },
      error: ()     => { this.error.set('Erro ao carregar componentes.'); this.loading.set(false); },
    });
  }

  add(payload: ComponentItemForm): Observable<ComponentItem> {
    return this.http.post<ComponentItem>(this.BASE, payload).pipe(
      tap(() => this.loadAll())
    );
  }

  update(id: string, payload: ComponentItemForm): Observable<ComponentItem> {
    return this.http.put<ComponentItem>(`${this.BASE}/${id}`, payload).pipe(
      tap(() => this.loadAll())
    );
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.BASE}/${id}`).pipe(
      tap(() => this.loadAll())
    );
  }
}
