import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Attendance } from '../../../core/services/models/attendance.model';
import { Employee } from '../../../core/services/models/employee.model';
import { AttendanceService } from '../../../core/services/services/attendance.service';
import { EmployeeService } from '../../../core/services/services/employee.service';

@Component({
  selector: 'app-attendance-entry',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance-entry.component.html'
})
export class AttendanceEntryComponent implements OnInit {
  employees: Employee[] = [];

  employeeId: number | null = null;
  attendanceDate = new Date().toISOString().slice(0, 10);
  attendanceStatus = 'PRESENT';
  checkIn = '09:30';
  checkOut = '18:00';
  remarks = '';

  submitting = false;
  loadingEmployees = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private attendanceService: AttendanceService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loadingEmployees = true;
    this.errorMessage = '';

    this.employeeService.getAll().subscribe({
      next: (employees) => {
        const list = Array.isArray(employees) ? employees : [];
        this.employees = list.map((emp) => {
          const raw = emp as Employee & { id?: number };
          const resolvedId = Number(raw.employeeId ?? raw.id);
          return {
            ...emp,
            employeeId: Number.isNaN(resolvedId) ? undefined : resolvedId
          };
        });
        this.loadingEmployees = false;
      },
      error: (err: unknown) => {
        this.errorMessage = this.extractErrorMessage(err, 'Failed to load employees.');
        this.loadingEmployees = false;
      }
    });
  }

  private toLocalTime(value: string): string | undefined {
    const trimmed = value?.trim();
    if (!trimmed) {
      return undefined;
    }
    return trimmed.length === 5 ? `${trimmed}:00` : trimmed;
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
    this.successMessage = '';

    if (!this.employeeId || !this.attendanceDate || !this.attendanceStatus) {
      this.errorMessage = 'Please select an employee, date, and attendance status.';
      return;
    }

    const empId = Number(this.employeeId);
    const payload = {
      employee: { employeeId: empId },
      employeeId: empId,
      attendanceDate: this.attendanceDate,
      attendanceStatus: this.attendanceStatus,
      checkIn: this.toLocalTime(this.checkIn),
      checkOut: this.toLocalTime(this.checkOut),
      remarks: this.remarks.trim() || undefined
    } as unknown as Attendance;

    this.submitting = true;
    this.attendanceService.create(payload).subscribe({
      next: () => {
        this.successMessage = 'Attendance recorded successfully.';
        this.remarks = '';
        this.submitting = false;
      },
      error: (err: unknown) => {
        this.errorMessage = this.extractErrorMessage(err, 'Failed to save attendance.');
        this.submitting = false;
      }
    });
  }
}