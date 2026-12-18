import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Observable, catchError, finalize, forkJoin, of } from 'rxjs';
import { Attendance } from '../../../core/services/models/attendance.model';
import { Employee } from '../../../core/services/models/employee.model';
import { AttendanceService } from '../../../core/services/services/attendance.service';
import { EmployeeService } from '../../../core/services/services/employee.service';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';

export interface MonthlySummaryRow {
  employeeId: number;
  employeeLabel: string;
  present: number;
  absent: number;
  halfDay: number;
  onLeave: number;
  totalRecords: number;
}

@Component({
  selector: 'app-attendance-monthly',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './attendance-monthly.component.html'
})
export class AttendanceMonthlyComponent implements OnInit {
  records: Attendance[] = [];
  filteredRecords: Attendance[] = [];
  monthlySummary: MonthlySummaryRow[] = [];
  employees: Employee[] = [];

  selectedMonth = this.getLocalMonthString();
  selectedEmployeeId: number | null = null;

  loading = false;
  errorMessage = '';
  successMessage = '';

  confirmOpen = false;
  pendingDeleteId: number | null = null;
  confirmMessage = '';

  constructor(
    private attendanceService: AttendanceService,
    private employeeService: EmployeeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private getLocalMonthString(date: Date = new Date()): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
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
      records: track('Attendance', this.attendanceService.getAll()),
      employees: track('Employees', this.employeeService.getAll())
    })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: ({ records, employees }) => {
          this.records = Array.isArray(records) ? records : [];
          this.employees = Array.isArray(employees) ? employees : [];
          this.applyFilters();

          if (failedSources.length > 0) {
            this.errorMessage = failedSources.join(' | ');
          }
          this.cdr.detectChanges();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to load monthly attendance.';
          this.cdr.detectChanges();
        }
      });
  }

  applyFilters(): void {
    this.filteredRecords = this.records.filter((rec) => {
      const matchesMonth =
        !this.selectedMonth ||
        Boolean(rec.attendanceDate && String(rec.attendanceDate).startsWith(this.selectedMonth));
      const recEmpId = this.resolveEmployeeId(rec);
      const matchesEmp =
        this.selectedEmployeeId === null || recEmpId === Number(this.selectedEmployeeId);
      return matchesMonth && matchesEmp;
    });

    this.buildMonthlySummary();
  }

  clearFilters(): void {
    this.selectedMonth = '';
    this.selectedEmployeeId = null;
    this.applyFilters();
    this.cdr.detectChanges();
  }

  private resolveEmployeeId(rec: Attendance): number | null {
    if (typeof rec.employeeId === 'number') {
      return rec.employeeId;
    }
    if (rec.employee && typeof rec.employee === 'object' && 'employeeId' in rec.employee) {
      return Number(rec.employee.employeeId);
    }
    return null;
  }

  getEmployeeName(rec: Attendance): string {
    if (
      rec.employee &&
      typeof rec.employee === 'object' &&
      'firstName' in rec.employee &&
      rec.employee.firstName
    ) {
      return `${rec.employee.firstName} ${rec.employee.lastName || ''}`.trim();
    }
    const empId = this.resolveEmployeeId(rec);
    if (empId) {
      const match = this.employees.find((e) => e.employeeId === empId);
      if (match) {
        return `${match.firstName} ${match.lastName}`.trim();
      }
      return `Employee #${empId}`;
    }
    return '-';
  }

  private buildMonthlySummary(): void {
    const map = new Map<number, MonthlySummaryRow>();

    for (const rec of this.filteredRecords) {
      const empId = this.resolveEmployeeId(rec) ?? 0;
      let row = map.get(empId);
      if (!row) {
        row = {
          employeeId: empId,
          employeeLabel: this.getEmployeeName(rec),
          present: 0,
          absent: 0,
          halfDay: 0,
          onLeave: 0,
          totalRecords: 0
        };
        map.set(empId, row);
      }

      row.totalRecords += 1;
      const status = (rec.attendanceStatus || '').toUpperCase();
      if (status === 'PRESENT') {
        row.present += 1;
      } else if (status === 'ABSENT') {
        row.absent += 1;
      } else if (status === 'HALF_DAY') {
        row.halfDay += 1;
      } else if (status === 'ON_LEAVE') {
        row.onLeave += 1;
      }
    }

    this.monthlySummary = Array.from(map.values()).sort((a, b) =>
      a.employeeLabel.localeCompare(b.employeeLabel)
    );
  }

  promptDelete(rec: Attendance): void {
    if (!rec.attendanceId) {
      return;
    }
    this.pendingDeleteId = rec.attendanceId;
    this.confirmMessage = `Delete attendance record on ${rec.attendanceDate} for ${this.getEmployeeName(rec)}?`;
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

    this.attendanceService
      .delete(id)
      .pipe(
        finalize(() => {
          this.pendingDeleteId = null;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.successMessage = 'Attendance record deleted.';
          this.cdr.detectChanges();
          this.loadData();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to delete attendance record.';
          this.cdr.detectChanges();
        }
      });
  }
}