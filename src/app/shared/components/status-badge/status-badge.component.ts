import { Component, input } from '@angular/core';

type BadgeVariant =
  // Transaction statuses (API — English)
  | 'RESERVED' | 'CONFIRMED' | 'SHIPPED' | 'CANCELLED'
  // Product statuses (API — English)
  | 'AVAILABLE' | 'UNAVAILABLE' | 'ONLINE_ONLY'
  // CHG statuses
  | 'Rascunho' | 'Em Análise' | 'Aprovado' | 'Em Execução' | 'Concluído'
  // CHG types
  | 'Normal' | 'Padrão' | 'Emergencial'
  // CHG impact/risk
  | 'Baixo' | 'Médio' | 'Alto' | 'Crítico';

const BADGE_LABELS: Record<string, string> = {
  'RESERVED':   'Reservado',
  'CONFIRMED':  'Confirmado',
  'SHIPPED':    'Enviado',
  'CANCELLED':  'Cancelado',
  'AVAILABLE':  'Disponível',
  'UNAVAILABLE':'Sem Estoque',
  'ONLINE_ONLY':'Apenas Online',
};

const BADGE_STYLES: Record<string, string> = {
  // Transaction statuses (API — English)
  'RESERVED':    'background:#eff6ff;color:#2563eb;border-color:#bfdbfe',
  'CONFIRMED':   'background:#f0fdf4;color:#16a34a;border-color:#bbf7d0',
  'SHIPPED':     'background:#f0fdf4;color:#15803d;border-color:#86efac',
  'CANCELLED':   'background:#fef2f2;color:#dc2626;border-color:#fecaca',
  // Product statuses
  'AVAILABLE':   'background:#f0fdf4;color:#15803d;border-color:#86efac',
  'UNAVAILABLE': 'background:#fef2f2;color:#dc2626;border-color:#fecaca',
  'ONLINE_ONLY': 'background:#eff6ff;color:#2563eb;border-color:#bfdbfe',
  // CHG statuses
  'Rascunho':    'background:#f9fafb;color:#6b7280;border-color:#e5e7eb',
  'Em Análise':  'background:#fffbeb;color:#b45309;border-color:#fde68a',
  'Aprovado':    'background:#eff6ff;color:#2563eb;border-color:#bfdbfe',
  'Em Execução': 'background:#f0fdf4;color:#16a34a;border-color:#bbf7d0',
  'Concluído':   'background:#f0fdf4;color:#15803d;border-color:#86efac',
  // CHG types
  'Normal':      'background:#f9fafb;color:#374151;border-color:#e5e7eb',
  'Padrão':      'background:#eff6ff;color:#2563eb;border-color:#bfdbfe',
  'Emergencial': 'background:#fef2f2;color:#dc2626;border-color:#fecaca',
  // Impact/Risk
  'Baixo':       'background:#f0fdf4;color:#16a34a;border-color:#bbf7d0',
  'Médio':       'background:#fffbeb;color:#b45309;border-color:#fde68a',
  'Alto':        'background:#fff7ed;color:#c2410c;border-color:#fed7aa',
  'Crítico':     'background:#fef2f2;color:#dc2626;border-color:#fecaca',
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
  readonly variant = input.required<BadgeVariant | string>();
  readonly label = input<string>();

  style(): string {
    const key = this.variant();
    return BADGE_STYLES[key] ?? 'background:#f3f4f6;color:#374151;border-color:#d1d5db';
  }

  displayLabel(): string {
    const key = this.variant();
    return this.label() ?? BADGE_LABELS[key] ?? key;
  }
}
