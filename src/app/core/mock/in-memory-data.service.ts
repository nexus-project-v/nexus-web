import { Injectable } from '@angular/core';
import { InMemoryDbService, RequestInfo, STATUS } from 'angular-in-memory-web-api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class InMemoryDataService implements InMemoryDbService {

  private _db: any = null;

  createDb() {
    const now = new Date().toISOString();
    const yesterday = new Date(Date.now() - 86400000).toISOString();

    this._db = {
      // ── Componentes (mesma estrutura do GET /api/v1/components) ──────────
      components: [
        { id: 'c6bd24fe-cbc9-4b03-99eb-11f2fcf1c001', name: 'BFF - Nexus',              version: '1.0.0' },
        { id: 'c6bd24fe-cbc9-4b03-99eb-11f2fcf1c002', name: 'MS - Nexus GMUD',          version: '2.0.0' },
        { id: 'c6bd24fe-cbc9-4b03-99eb-11f2fcf1c003', name: 'MS Nexus Kafka Service',   version: '1.3.2' },
        { id: 'c6bd24fe-cbc9-4b03-99eb-11f2fcf1c004', name: 'CI/CD - Nexus',            version: '3.1.0' },
      ],

      // ── Mudanças (mesma estrutura do GET /api/v1/changes) ────────────────
      // Campo principal: changeStatus  (normalizado para status no frontend via normalize())
      changes: [
        {
          id: '6d783b9e-1384-4d95-868d-d794e7bd61d1',
          title: 'Atualização cluster Kubernetes',
          description: 'Upgrade do cluster EKS para versão 1.29 com correções de segurança',
          componentId: 'c6bd24fe-cbc9-4b03-99eb-11f2fcf1c002',
          environment: 'PROD',
          changeType: 'NORMAL',
          requestBy: 'devops-team',
          changeStatus: 'CREATED',
          createdAt: yesterday,
          updatedAt: yesterday,
          timeline: [
            { event: 'DRAFT',               timestamp: yesterday },
            { event: 'VALIDATED',           timestamp: yesterday },
            { event: 'PREPARED_FOR_DEPLOY', timestamp: yesterday },
            { event: 'CREATED',             timestamp: yesterday },
          ],
        },
        {
          id: 'a1b2c3d4-0000-4d95-868d-d794e7bd0000',
          title: 'Deploy MS Nexus GMUD v2',
          description: 'Atualização do microsserviço de GMUD para versão 2.0 com melhorias de performance',
          componentId: 'c6bd24fe-cbc9-4b03-99eb-11f2fcf1c001',
          environment: 'DEV',
          changeType: 'NORMAL',
          requestBy: 'nexus-team',
          changeStatus: 'DRAFT',
          createdAt: now,
          updatedAt: now,
          timeline: [
            { event: 'DRAFT', timestamp: now },
          ],
        },
      ],

      // ── Agendamentos (mesma estrutura do GET /api/v1/scheduleds) ─────────
      scheduleds: [],
    };

    this.startBackgroundProcessor();
    return this._db;
  }

  /** Mapeia URLs /api/v1/... → coleções sem prefixo de versão */
  parseRequestUrl(url: string, utils: any) {
    return utils.parseRequestUrl(url.replace(/\/v1\//, '/'));
  }

  // ──────────────────────────────────────────────────────────────────────────
  // GET customizado para /changes/:id/status
  // ──────────────────────────────────────────────────────────────────────────
  get(reqInfo: RequestInfo): Observable<any> | undefined {
    if (reqInfo.collectionName === 'changes' && reqInfo.url.endsWith('/status')) {
      return reqInfo.utils.createResponse$(() => {
        const parts = reqInfo.url.split('/');
        const id = parts[parts.length - 2];
        const change = reqInfo.collection.find((c: any) => c.id === id);
        if (!change) {
          return { status: STATUS.NOT_FOUND, body: { message: 'Change not found' } };
        }
        return {
          status: STATUS.OK,
          body: {
            changeId:     change.id,
            changeStatus: change.changeStatus,
            updatedAt:    change.updatedAt,
            timeline:     change.timeline,
            log_change:   this.buildKafkaLogs(change),
          },
        };
      });
    }
    return undefined;
  }

  private buildKafkaLogs(change: any): any[] {
    const logs: any[] = [];
    const base = new Date(change.createdAt).getTime();
    const add = (offsetMs: number, level: string, message: string) =>
      logs.push({ timestamp: new Date(base + offsetMs).toISOString(), level, message });

    add(0,     'INFO',  `[KAFKA] Tópico change.created recebido — changeId=${change.id}`);
    add(120,   'INFO',  `[KAFKA] Mensagem publicada no tópico change.validation.request`);
    add(350,   'INFO',  `[CONSUMER] MS Nexus GMUD consumiu evento de validação`);

    if (['VALIDATED', 'PREPARED_FOR_DEPLOY', 'CREATED'].includes(change.changeStatus)) {
      add(800,  'INFO',  `[KAFKA] Validação concluída — status atualizado para VALIDATED`);
      add(900,  'INFO',  `[KAFKA] Publicando em change.deploy.preparation`);
      add(1100, 'INFO',  `[CONSUMER] MS Nexus Kafka Service consumiu evento de preparação`);
    }

    if (['PREPARED_FOR_DEPLOY', 'CREATED'].includes(change.changeStatus)) {
      add(1500, 'INFO',  `[KAFKA] Preparação concluída — status atualizado para PREPARED_FOR_DEPLOY`);
      add(1600, 'INFO',  `[KAFKA] Publicando em change.deploy.request`);
    }

    if (change.changeStatus === 'CREATED') {
      add(2200, 'INFO',  `[KAFKA] Deploy executado com sucesso — status atualizado para CREATED`);
      add(2300, 'INFO',  `[KAFKA] Evento change.completed publicado`);
    }

    if (change.changeStatus === 'REJECTED') {
      add(800,  'WARN',  `[KAFKA] Validação falhou — campos obrigatórios ausentes`);
      add(850,  'ERROR', `[KAFKA] Status atualizado para REJECTED`);
    }

    if (change.changeStatus === 'ROLLBACK') {
      add(2200, 'WARN',  `[KAFKA] Falha detectada no deploy`);
      add(2300, 'ERROR', `[KAFKA] Iniciando rollback — publicando em change.rollback.request`);
      add(2600, 'INFO',  `[KAFKA] Rollback concluído — status atualizado para ROLLBACK`);
    }

    return logs;
  }

  // ──────────────────────────────────────────────────────────────────────────
  // POST customizado para /changes e /scheduleds
  // ──────────────────────────────────────────────────────────────────────────
  post(reqInfo: RequestInfo): Observable<any> | undefined {

    // POST /changes → cria mudança com changeStatus: DRAFT
    if (reqInfo.collectionName === 'changes') {
      const body = reqInfo.utils.getJsonBody(reqInfo.req);
      const now  = new Date().toISOString();
      const newChange = {
        title: '', description: '', componentId: '', environment: 'DEV',
        changeType: 'NORMAL', requestBy: '',
        ...body,
        id:           crypto.randomUUID(),
        changeStatus: 'DRAFT',     // ← campo real da API
        createdAt:    now,
        updatedAt:    now,
        timeline:     [{ event: 'DRAFT', timestamp: now }],
      };
      reqInfo.collection.push(newChange);
      return reqInfo.utils.createResponse$(() => ({ body: newChange, status: STATUS.CREATED }));
    }

    // POST /scheduleds → cria agendamento e avança DRAFT → VALIDATED
    if (reqInfo.collectionName === 'scheduleds') {
      const body = reqInfo.utils.getJsonBody(reqInfo.req);
      const now  = new Date().toISOString();
      const newScheduled = {
        responsible: '', start: '', end: '', changeId: '',
        ...body,
        id: crypto.randomUUID(),
      };
      reqInfo.collection.push(newScheduled);

      // Transição DRAFT → VALIDATED ao criar o schedule
      const change = this._db.changes.find((c: any) => c.id === newScheduled.changeId);
      if (change && change.changeStatus === 'DRAFT') {
        change.changeStatus = 'VALIDATED';
        change.updatedAt    = now;
        change.timeline.push({ event: 'VALIDATED', timestamp: now });
      }

      return reqInfo.utils.createResponse$(() => ({ body: newScheduled, status: STATUS.CREATED }));
    }

    return undefined;
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Processador em background: avança status automaticamente a cada 10s
  //   VALIDATED → PREPARED_FOR_DEPLOY → CREATED
  // ──────────────────────────────────────────────────────────────────────────
  private startBackgroundProcessor() {
    const progression: Record<string, string> = {
      VALIDATED:           'PREPARED_FOR_DEPLOY',
      PREPARED_FOR_DEPLOY: 'CREATED',
    };

    setInterval(() => {
      if (!this._db) return;
      this._db.changes.forEach((change: any) => {
        const next = progression[change.changeStatus];
        if (next) {
          const now = new Date().toISOString();
          change.changeStatus = next;
          change.updatedAt    = now;
          change.timeline.push({ event: next, timestamp: now });
        }
      });
    }, 10_000);
  }
}
