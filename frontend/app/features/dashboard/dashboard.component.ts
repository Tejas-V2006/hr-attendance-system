import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable, catchError, finalize, forkJoin, of } from 'rxjs';
import { DepartmentService } from '../../core/services/services/department.service';
import { EmployeeService } from '../../core/services/services/employee.service';
import { LeaveTypeService } from '../../core/services/services/leave-type.service';
import { LeaveRequestService } from '../../core/services/services/leave-request.service';
import { AttendanceService } from '../../core/services/services/attendance.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  loading = false;
  errorMessage = '';

  departmentCount = 0;
  employeeCount = 0;
  leaveTypeCount = 0;
  totalLeaveRequests = 0;
  pendingLeaveRequests = 0;
  todayAttendanceCount = 0;

  constructor(
    private departmentService: DepartmentService,
    private employeeService: EmployeeService,
    private leaveTypeService: LeaveTypeService,
    private leaveRequestService: LeaveRequestService,
    private attendanceService: AttendanceService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  private getLocalDateString(date: Date = new Date()): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    const today = this.getLocalDateString();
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
      departments: track('Departments', this.departmentService.getAll()),
      employees: track('Employees', this.employeeService.getAll()),
      leaveTypes: track('Leave Types', this.leaveTypeService.getAll()),
      leaveRequests: track('Leave Requests', this.leaveRequestService.getAll()),
      attendance: track('Attendance', this.attendanceService.getAll())
    })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: ({ departments, employees, leaveTypes, leaveRequests, attendance }) => {
          const deptList = Array.isArray(departments) ? departments : [];
          const empList = Array.isArray(employees) ? employees : [];
          const ltList = Array.isArray(leaveTypes) ? leaveTypes : [];
          const lrList = Array.isArray(leaveRequests) ? leaveRequests : [];
          const attList = Array.isArray(attendance) ? attendance : [];

          this.departmentCount = deptList.length;
          this.employeeCount = empList.length;
          this.leaveTypeCount = ltList.length;
          this.totalLeaveRequests = lrList.length;
          this.pendingLeaveRequests = lrList.filter(
            (r) => String(r.status || '').toUpperCase() === 'PENDING'
          ).length;
          this.todayAttendanceCount = attList.filter(
            (a) => String(a.attendanceDate || '').slice(0, 10) === today
          ).length;

          if (failedSources.length > 0) {
            this.errorMessage = failedSources.join(' | ');
          }
          this.cdr.detectChanges();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to load dashboard summary.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }
}