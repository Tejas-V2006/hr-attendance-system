import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Observable, catchError, finalize, forkJoin, of } from 'rxjs';
import { LeaveRequest } from '../../../core/services/models/leave-request.model';
import { Employee } from '../../../core/services/models/employee.model';
import { LeaveType } from '../../../core/services/models/leave-type.model';
import { LeaveRequestService } from '../../../core/services/services/leave-request.service';
import { EmployeeService } from '../../../core/services/services/employee.service';
import { LeaveTypeService } from '../../../core/services/services/leave-type.service';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-leave-request-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './leave-request-list.component.html'
})
export class LeaveRequestListComponent implements OnInit {
  requests: LeaveRequest[] = [];
  employees: Employee[] = [];
  leaveTypes: LeaveType[] = [];

  loading = false;
  errorMessage = '';
  successMessage = '';

  reviewingRequest: LeaveRequest | null = null;
  reviewStatus = 'APPROVED';
  reviewRemarks = '';
  reviewing = false;

  confirmOpen = false;
  pendingDeleteId: number | null = null;
  confirmMessage = '';

  constructor(
    private leaveRequestService: LeaveRequestService,
    private employeeService: EmployeeService,
    private leaveTypeService: LeaveTypeService,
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
      requests: track('Leave Requests', this.leaveRequestService.getAll()),
      employees: track('Employees', this.employeeService.getAll()),
      leaveTypes: track('Leave Types', this.leaveTypeService.getAll())
    })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: ({ requests, employees, leaveTypes }) => {
          this.requests = Array.isArray(requests) ? requests : [];
          this.employees = Array.isArray(employees) ? employees : [];
          this.leaveTypes = Array.isArray(leaveTypes) ? leaveTypes : [];

          if (failedSources.length > 0) {
            this.errorMessage = failedSources.join(' | ');
          }
          this.cdr.detectChanges();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to load leave requests.';
          this.cdr.detectChanges();
        }
      });
  }

  getEmployeeName(req: LeaveRequest): string {
    if (req.employee && typeof req.employee === 'object' && 'firstName' in req.employee) {
      return `${req.employee.firstName} ${req.employee.lastName || ''}`.trim();
    }
    const empId =
      typeof req.employeeId === 'number'
        ? req.employeeId
        : req.employee && typeof req.employee === 'object' && 'employeeId' in req.employee
        ? Number(req.employee.employeeId)
        : null;
    if (empId) {
      const found = this.employees.find((e) => e.employeeId === empId);
      if (found) {
        return `${found.firstName} ${found.lastName}`.trim();
      }
      return `Employee #${empId}`;
    }
    return '-';
  }

  getLeaveTypeName(req: LeaveRequest): string {
    if (req.leaveType && typeof req.leaveType === 'object' && 'leaveName' in req.leaveType) {
      return req.leaveType.leaveName || '-';
    }
    const ltId =
      typeof req.leaveTypeId === 'number'
        ? req.leaveTypeId
        : req.leaveType && typeof req.leaveType === 'object' && 'leaveTypeId' in req.leaveType
        ? Number(req.leaveType.leaveTypeId)
        : null;
    if (ltId) {
      const found = this.leaveTypes.find((t) => t.leaveTypeId === ltId);
      if (found) {
        return found.leaveName || '-';
      }
      return `Leave Type #${ltId}`;
    }
    return '-';
  }

  startReview(req: LeaveRequest): void {
    this.reviewingRequest = req;
    this.reviewStatus = 'APPROVED';
    this.reviewRemarks = req.remarks || '';
    this.cdr.detectChanges();
  }

  cancelReview(): void {
    this.reviewingRequest = null;
    this.reviewRemarks = '';
    this.cdr.detectChanges();
  }

  submitReview(): void {
    if (!this.reviewingRequest || !this.reviewingRequest.leaveRequestId) {
      return;
    }
    const requestId = this.reviewingRequest.leaveRequestId;
    const statusToApply = this.reviewStatus;
    const trimmedRemarks = this.reviewRemarks.trim();

    const updatedRequest: LeaveRequest = {
      ...this.reviewingRequest,
      status: statusToApply,
      remarks: trimmedRemarks || this.reviewingRequest.remarks
    };

    this.reviewing = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    this.leaveRequestService
      .update(requestId, updatedRequest)
      .pipe(
        finalize(() => {
          this.reviewing = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.successMessage = `Leave request ${statusToApply.toLowerCase()}.`;
          this.reviewingRequest = null;
          this.reviewRemarks = '';
          this.cdr.detectChanges();
          this.loadData();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to review leave request.';
          this.cdr.detectChanges();
        }
      });
  }

  promptDelete(req: LeaveRequest): void {
    if (!req.leaveRequestId) {
      return;
    }
    this.pendingDeleteId = req.leaveRequestId;
    this.confirmMessage = `Delete leave request #${req.leaveRequestId}?`;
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

    this.leaveRequestService
      .delete(id)
      .pipe(
        finalize(() => {
          this.pendingDeleteId = null;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.successMessage = 'Leave request deleted.';
          this.cdr.detectChanges();
          this.loadData();
        },
        error: (err: unknown) => {
          this.errorMessage =
            err instanceof Error ? err.message : 'Failed to delete leave request.';
          this.cdr.detectChanges();
        }
      });
  }
}