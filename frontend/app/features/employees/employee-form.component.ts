import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Employee } from '../../../core/services/models/employee.model';
import { Department } from '../../../core/services/models/department.model';
import { EmployeeService } from '../../../core/services/services/employee.service';
import { DepartmentService } from '../../../core/services/services/department.service';

export type EmployeeStatus = 'ACTIVE' | 'INACTIVE';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './employee-form.component.html'
})
export class EmployeeFormComponent implements OnInit {
  form: FormGroup;
  departments: Department[] = [];
  employeeId: number | null = null;
  isEditMode = false;

  loading = false;
  submitting = false;
  errorMessage = '';

  statuses: EmployeeStatus[] = ['ACTIVE', 'INACTIVE'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private employeeService: EmployeeService,
    private departmentService: DepartmentService
  ) {
    this.form = this.fb.group({
      employeeCode: ['', [Validators.required, Validators.maxLength(20)]],
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      phone: ['', [Validators.required, Validators.maxLength(20)]],
      designation: ['', [Validators.required, Validators.maxLength(100)]],
      joiningDate: [this.todayIso(), [Validators.required]],
      departmentId: [null as number | null, [Validators.required]],
      status: ['ACTIVE' as EmployeeStatus, [Validators.required]]
    });
  }

  get isEdit(): boolean {
    return this.isEditMode;
  }

  ngOnInit(): void {
    this.loadDepartments();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.employeeId = Number(idParam);
      this.isEditMode = true;
      this.loadEmployee(this.employeeId);
    }
  }

  private todayIso(): string {
    return new Date().toISOString().split('T')[0];
  }

  private getDepartmentNumericId(dept: Department): number | null {
    const rawId = dept.departmentId ?? (dept as Department & { id?: number }).id;
    return rawId !== undefined && rawId !== null ? Number(rawId) : null;
  }

  loadDepartments(): void {
    this.departmentService.getAll().subscribe({
      next: (departments) => {
        this.departments = departments;
        if (!this.isEditMode && !this.form.value.departmentId && departments.length > 0) {
          const firstId = this.getDepartmentNumericId(departments[0]);
          if (firstId !== null) {
            this.form.patchValue({ departmentId: firstId });
          }
        }
      },
      error: (err: Error) => {
        this.errorMessage = `Failed to load departments: ${err.message}`;
      }
    });
  }

  loadEmployee(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.employeeService.getById(id).subscribe({
      next: (emp: Employee) => {
        const deptId =
          emp.departmentId ??
          (emp.department
            ? emp.department.departmentId ??
              (emp.department as { id?: number }).id ??
              null
            : null);

        this.form.patchValue({
          employeeCode: emp.employeeCode,
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          phone: emp.phone || '',
          designation: emp.designation || '',
          joiningDate: emp.joiningDate ? emp.joiningDate.substring(0, 10) : this.todayIso(),
          departmentId: deptId !== null ? Number(deptId) : null,
          status: (emp.status as EmployeeStatus) || 'ACTIVE'
        });
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    const raw = this.form.value;
    const deptId = Number(raw.departmentId);

    const payload = {
      ...(this.isEditMode && this.employeeId ? { employeeId: this.employeeId } : {}),
      employeeCode: String(raw.employeeCode).trim(),
      firstName: String(raw.firstName).trim(),
      lastName: String(raw.lastName).trim(),
      email: String(raw.email).trim(),
      phone: String(raw.phone).trim(),
      designation: String(raw.designation).trim(),
      joiningDate: raw.joiningDate,
      department: { departmentId: deptId },
      status: raw.status as EmployeeStatus
    } as unknown as Employee;

    const request$ =
      this.isEditMode && this.employeeId
        ? this.employeeService.update(this.employeeId, payload)
        : this.employeeService.create(payload);

    request$.subscribe({
      next: () => {
        this.submitting = false;
        this.router.navigate(['/employees']);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.submitting = false;
      }
    });
  }

  hasError(controlName: string, errorName: string): boolean {
    const control = this.form.get(controlName);
    return !!(control && control.hasError(errorName) && (control.dirty || control.touched));
  }
}