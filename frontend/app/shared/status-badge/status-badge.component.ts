import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="status-badge" [ngClass]="badgeClass()">
      {{ status || '-' }}
    </span>
  `,
  styles: [`
    .status-badge {
      display: inline-block;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      background-color: #e2e8f0;
      color: #334155;
    }
    .status-badge.badge-success {
      background-color: #dcfce7;
      color: #166534;
    }
    .status-badge.badge-warning {
      background-color: #fef9c3;
      color: #854d0e;
    }
    .status-badge.badge-danger {
      background-color: #fee2e2;
      color: #991b1b;
    }
    .status-badge.badge-info {
      background-color: #dbeafe;
      color: #1e40af;
    }
  `]
})
export class StatusBadgeComponent {
  @Input() status: string | null | undefined = '';

  badgeClass(): string {
    const normalized = (this.status || '').toUpperCase();
    if (['ACTIVE', 'APPROVED', 'PRESENT'].includes(normalized)) {
      return 'badge-success';
    }
    if (['PENDING', 'HALF_DAY'].includes(normalized)) {
      return 'badge-warning';
    }
    if (['INACTIVE', 'REJECTED', 'CANCELLED', 'ABSENT'].includes(normalized)) {
      return 'badge-danger';
    }
    if (['ON_LEAVE'].includes(normalized)) {
      return 'badge-info';
    }
    return '';
  }
}
