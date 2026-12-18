import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { Department } from '../../../core/services/models/department.model';
import { DepartmentService } from '../../../core/services/services/department.service';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './department-list.component.html'
})
export class DepartmentListComponent implements OnInit {
  departments: Department[] = [];
  filteredDepartments: Department[] = [];
  searchQuery = '';

  loading = false;
  errorMessage = '';
  successMessage = '';

  confirmOpen = false;
  pendingDeleteId: number | null = null;
  confirmMessage = '';

  constructor(
    private departmentService: DepartmentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.departmentService
      .getAll()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (depts) => {
          this.departments = Array.isArray(depts) ? depts : [];
          this.applyFilter();
          this.cdr.detectChanges();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to load departments.';
          this.cdr.detectChanges();
        }
      });
  }

  applyFilter(): void {
    const q = this.searchQuery.trim().toLowerCase();
    this.filteredDepartments = this.departments.filter((d) => {
      if (!q) {
        return true;
      }
      return (
        (d.departmentName || '').toLowerCase().includes(q) ||
        (d.departmentCode || '').toLowerCase().includes(q) ||
        (d.description || '').toLowerCase().includes(q)
      );
    });
  }

  promptDelete(dept: Department): void {
    if (!dept.departmentId) {
      return;
    }
    this.pendingDeleteId = dept.departmentId;
    this.confirmMessage = `Delete department "${dept.departmentName}"?`;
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

    this.departmentService
      .delete(id)
      .pipe(
        finalize(() => {
          this.pendingDeleteId = null;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.successMessage = 'Department deleted.';
          this.cdr.detectChanges();
          this.loadDepartments();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to delete department.';
          this.cdr.detectChanges();
        }
      });
  }
}