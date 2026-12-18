import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Observable, catchError, finalize, forkJoin, of } from 'rxjs';
import { Employee } from '../../../core/services/models/employee.model';
import { Department } from '../../../core/services/models/department.model';
import { EmployeeService } from '../../../core/services/services/employee.service';
import { DepartmentService } from '../../../core/services/services/department.service';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './employee-list.component.html'
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  departments: Department[] = [];

  searchQuery = '';
  selectedDepartmentId: number | null = null;
  selectedStatus = '';

  loading = false;
  errorMessage = '';
  successMessage = '';

  confirmOpen = false;
  pendingEmployee: Employee | null = null;
  pendingActionType: 'deactivate' | 'delete' = 'deactivate';
  confirmMessage = '';

  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    const failedSources: string[] = [];

    const track = <T>(label: string, source$: Observable<T[]>): Observable<T[]> =>
      source$.pipe(
        catchError((err: unknown) => {
          const msg = err instanceof Error ? err.message : `${label} failed`;
          failedSources.push(`${label}: ${msg}`);
          return of([] as T[]);
        })
      );

    forkJoin({
      employees: track('Employees', this.employeeService.getAll()),
      departments: track('Departments', this.departmentService.getAll())
    })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: ({ employees, departments }) => {
          this.employees = Array.isArray(employees) ? employees : [];
          this.departments = Array.isArray(departments) ? departments : [];
          this.applyFilters();

          if (failedSources.length > 0) {
            this.errorMessage = failedSources.join(' | ');
          }
          this.cdr.detectChanges();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to load employees.';
          this.cdr.detectChanges();
        }
      });
  }

  applyFilters(): void {
    const q = this.searchQuery.trim().toLowerCase();
    this.filteredEmployees = this.employees.filter((emp) => {
      const fullName = `${emp.firstName || ''} ${emp.lastName || ''}`.toLowerCase();
      const code = (emp.employeeCode || '').toLowerCase();
      const email = (emp.email || '').toLowerCase();
      const matchesQuery = !q || fullName.includes(q) || code.includes(q) || email.includes(q);

      const empDeptId = this.resolveDepartmentId(emp);
      const matchesDept =
        this.selectedDepartmentId === null || empDeptId === Number(this.selectedDepartmentId);

      const matchesStatus =
        !this.selectedStatus || (emp.status || '').toUpperCase() === this.selectedStatus;

      return matchesQuery && matchesDept && matchesStatus;
    });
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedDepartmentId = null;
    this.selectedStatus = '';
    this.applyFilters();
    this.cdr.detectChanges();
  }

  private resolveDepartmentId(emp: Employee): number | null {
    if (typeof emp.departmentId === 'number') {
      return emp.departmentId;
    }
    if (emp.department && typeof emp.department === 'object' && 'departmentId' in emp.department) {
      return Number(emp.department.departmentId);
    }
    return null;
  }

  getDepartmentName(emp: Employee): string {
    if (
      emp.department &&
      typeof emp.department === 'object' &&
      'departmentName' in emp.department &&
      emp.department.departmentName
    ) {
      return emp.department.departmentName;
    }
    const deptId = this.resolveDepartmentId(emp);
    if (deptId) {
      const match = this.departments.find((d) => d.departmentId === deptId);
      if (match) {
        return match.departmentName;
      }
    }
    return '-';
  }

  promptDeactivate(emp: Employee): void {
    this.pendingEmployee = emp;
    this.pendingActionType = 'deactivate';
    this.confirmMessage = `Deactivate ${emp.firstName} ${emp.lastName} (${emp.employeeCode})?`;
    this.confirmOpen = true;
    this.cdr.detectChanges();
  }

  promptDelete(emp: Employee): void {
    this.pendingEmployee = emp;
    this.pendingActionType = 'delete';
    this.confirmMessage = `Delete ${emp.firstName} ${emp.lastName} (${emp.employeeCode})? This cannot be undone.`;
    this.confirmOpen = true;
    this.cdr.detectChanges();
  }

  cancelConfirm(): void {
    this.confirmOpen = false;
    this.pendingEmployee = null;
    this.cdr.detectChanges();
  }

  confirmAction(): void {
    if (!this.pendingEmployee || !this.pendingEmployee.employeeId) {
      return;
    }
    const id = this.pendingEmployee.employeeId;
    const action = this.pendingActionType;
    this.confirmOpen = false;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    const request$ =
      action === 'deactivate'
        ? this.employeeService.deactivate(id)
        : this.employeeService.delete(id);

    request$
      .pipe(
        finalize(() => {
          this.pendingEmployee = null;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.successMessage =
            action === 'deactivate' ? 'Employee deactivated.' : 'Employee deleted.';
          this.cdr.detectChanges();
          this.loadData();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error
              ? err.message
              : action === 'deactivate'
              ? 'Failed to deactivate employee.'
              : 'Failed to delete employee.';
          this.cdr.detectChanges();
        }
      });
  }
}