import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { LeaveType } from '../../../core/services/models/leave-type.model';
import { LeaveTypeService } from '../../../core/services/services/leave-type.service';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-leave-type-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './leave-type-list.component.html'
})
export class LeaveTypeListComponent implements OnInit {
  leaveTypes: LeaveType[] = [];
  filteredLeaveTypes: LeaveType[] = [];
  searchQuery = '';

  loading = false;
  errorMessage = '';
  successMessage = '';

  confirmOpen = false;
  pendingDeleteId: number | null = null;
  confirmMessage = '';

  constructor(
    private leaveTypeService: LeaveTypeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLeaveTypes();
  }

  loadLeaveTypes(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.leaveTypeService
      .getAll()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (types) => {
          this.leaveTypes = Array.isArray(types) ? types : [];
          this.applyFilter();
          this.cdr.detectChanges();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to load leave types.';
          this.cdr.detectChanges();
        }
      });
  }

  applyFilter(): void {
    const q = this.searchQuery.trim().toLowerCase();
    this.filteredLeaveTypes = this.leaveTypes.filter((lt) => {
      if (!q) {
        return true;
      }
      return (
        (lt.leaveName || '').toLowerCase().includes(q) ||
        (lt.description || '').toLowerCase().includes(q)
      );
    });
  }

  promptDelete(lt: LeaveType): void {
    if (!lt.leaveTypeId) {
      return;
    }
    this.pendingDeleteId = lt.leaveTypeId;
    this.confirmMessage = `Delete leave type "${lt.leaveName}"?`;
    this.confirmOpen = true;
    this.cdr.detectChanges();
  }

  cancelDelete(): void {
    this.confirmOpen = false;
    this.pendingDeleteId = null;
    this.cdr.detectChanges();
  }

  confirmDelete(): void {
    if (!this.pendingDeleteId) {
      return;
    }
    const id = this.pendingDeleteId;
    this.confirmOpen = false;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    this.leaveTypeService
      .delete(id)
      .pipe(
        finalize(() => {
          this.pendingDeleteId = null;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.successMessage = 'Leave type deleted.';
          this.cdr.detectChanges();
          this.loadLeaveTypes();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to delete leave type.';
          this.cdr.detectChanges();
        }
      });
  }
}