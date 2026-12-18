import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Observable, catchError, finalize, forkJoin, of } from 'rxjs';
import { Employee } from '../../../core/services/models/employee.model';
import { LeaveRequest } from '../../../core/services/models/leave-request.model';
import { Attendance } from '../../../core/services/models/attendance.model';
import { EmployeeService } from '../../../core/services/services/employee.service';
import { LeaveRequestService } from '../../../core/services/services/leave-request.service';
import { AttendanceService } from '../../../core/services/services/attendance.service';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusBadgeComponent],
  templateUrl: './employee-detail.component.html'
})
export class EmployeeDetailComponent implements OnInit {
  employee: Employee | null = null;
  leaveRequests: LeaveRequest[] = [];
  attendanceRecords: Attendance[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private employeeService: EmployeeService,
    private leaveRequestService: LeaveRequestService,
    private attendanceService: AttendanceService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const employeeId = Number(idParam);
    if (!idParam || Number.isNaN(employeeId) || employeeId <= 0) {
      this.errorMessage = 'Invalid employee ID.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }
    this.loadDetails(employeeId);
  }

  private loadDetails(employeeId: number): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    const failedSources: string[] = [];

    const track = <T>(
      label: string,
      source$: Observable<T>,
      fallback: T
    ): Observable<T> =>
      source$.pipe(
        catchError((err: unknown) => {
          const msg = err instanceof Error ? err.message : `${label} failed`;
          failedSources.push(`${label}: ${msg}`);
          return of(fallback);
        })
      );

    forkJoin({
      employee: track<Employee | null>(
        'Employee Profile',
        this.employeeService.getById(employeeId),
        null
      ),
      leaves: track<LeaveRequest[]>(
        'Leave Requests',
        this.leaveRequestService.getAll(employeeId),
        []
      ),
      attendance: track<Attendance[]>(
        'Attendance',
        this.attendanceService.getAll({ employeeId }),
        []
      )
    })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: ({ employee, leaves, attendance }) => {
          this.employee = employee;
          this.leaveRequests = Array.isArray(leaves) ? leaves : [];
          this.attendanceRecords = Array.isArray(attendance) ? attendance : [];

          if (failedSources.length > 0) {
            this.errorMessage = failedSources.join(' | ');
          }
          this.cdr.detectChanges();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to load employee details.';
          this.cdr.detectChanges();
        }
      });
  }
}