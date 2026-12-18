import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { LeaveRequest } from '../../../core/services/models/leave-request.model';
import { Employee } from '../../../core/services/models/employee.model';
import { LeaveType } from '../../../core/services/models/leave-type.model';
import { LeaveRequestService } from '../../../core/services/services/leave-request.service';
import { EmployeeService } from '../../../core/services/services/employee.service';
import { LeaveTypeService } from '../../../core/services/services/leave-type.service';

@Component({
  selector: 'app-leave-request-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './leave-request-form.component.html'
})
export class LeaveRequestFormComponent implements OnInit {
  form: FormGroup;
  employees: Employee[] = [];
  leaveTypes: LeaveType[] = [];
  submitting = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private leaveRequestService: LeaveRequestService,
    private employeeService: EmployeeService,
    private leaveTypeService: LeaveTypeService
  ) {
    const today = new Date().toISOString().slice(0, 10);
    this.form = this.fb.group({
      employeeId: [null as number | null, Validators.required],
      leaveTypeId: [null as number | null, Validators.required],
      fromDate: [today, Validators.required],
      toDate: [today, Validators.required],
      reason: ['', [ Validators.maxLength(255)]]
    });
  }

  ngOnInit(): void {
    forkJoin({
      employees: this.employeeService.getAll(),
      leaveTypes: this.leaveTypeService.getAll()
    }).subscribe({
      next: ({ employees, leaveTypes }) => {
        const empList = Array.isArray(employees) ? employees : [];
        this.employees = empList.map((emp) => {
          const raw = emp as Employee & { id?: number };
          const resolvedId = Number(raw.employeeId ?? raw.id);
          return {
            ...emp,
            employeeId: Number.isNaN(resolvedId) ? undefined : resolvedId
          };
        });

        const ltList = Array.isArray(leaveTypes) ? leaveTypes : [];
        this.leaveTypes = ltList.map((lt) => {
          const raw = lt as LeaveType & { id?: number };
          const resolvedId = Number(raw.leaveTypeId ?? raw.id);
          return {
            ...lt,
            leaveTypeId: Number.isNaN(resolvedId) ? undefined : resolvedId
          };
        });
      },
      error: (err: unknown) => {
        this.errorMessage = this.extractErrorMessage(err, 'Failed to load form data.');
      }
    });
  }

  private calculateTotalDays(fromDate: string, toDate: string): number {
    const start = new Date(`${fromDate}T00:00:00`);
    const end = new Date(`${toDate}T00:00:00`);
    const diffMs = end.getTime() - start.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
    return diffDays >= 1 ? diffDays : 1;
  }

  private extractErrorMessage(err: unknown, fallback: string): string {
    if (typeof err === 'string' && err.trim()) {
      return err;
    }
    if (err && typeof err === 'object') {
      const anyErr = err as { error?: { message?: string }; message?: string; status?: number };
      if (anyErr.error?.message) {
        return anyErr.error.message;
      }
      if (anyErr.message) {
        return anyErr.status ? `${anyErr.status}: ${anyErr.message}` : anyErr.message;
      }
    }
    return fallback;
  }

  onSubmit(): void {
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage = 'Please complete all required fields';
      return;
    }

    const raw = this.form.value;
    if (raw.toDate < raw.fromDate) {
      this.errorMessage = 'To Date cannot be earlier than From Date.';
      return;
    }

    const empId = Number(raw.employeeId);
    const ltId = Number(raw.leaveTypeId);
    const totalDays = this.calculateTotalDays(raw.fromDate, raw.toDate);
    const reason = String(raw.reason || '').trim();

    const payload = {
      employee: { employeeId: empId },
      employeeId: empId,
      leaveType: { leaveTypeId: ltId },
      leaveTypeId: ltId,
      fromDate: raw.fromDate,
      toDate: raw.toDate,
      totalDays,
      reason,
      status: 'PENDING'
    } as unknown as LeaveRequest;

    this.submitting = true;
    this.leaveRequestService.create(payload).subscribe({
      next: () => {
        this.submitting = false;
        this.router.navigate(['/leave-requests']);
      },
      error: (err: unknown) => {
        this.errorMessage = this.extractErrorMessage(err, 'Failed to submit leave request.');
        this.submitting = false;
      }
    });
  }
}