import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Department } from '../../../core/services/models/department.model';
import { DepartmentService } from '../../../core/services/services/department.service';

@Component({
  selector: 'app-department-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './department-form.component.html'
})
export class DepartmentFormComponent implements OnInit {
  form: FormGroup;
  departmentId: number | null = null;
  isEdit = false;
  submitting = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private departmentService: DepartmentService
  ) {
    this.form = this.fb.group({
      departmentCode: ['', [Validators.required, Validators.maxLength(20)]],
      departmentName: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.maxLength(100)]],
      active: [true]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.departmentId = Number(idParam);
      this.isEdit = true;
      this.departmentService.getById(this.departmentId).subscribe({
        next: (dept: Department) => {
          this.form.patchValue({
            departmentCode: dept.departmentCode || '',
            departmentName: dept.departmentName || '',
            description: dept.description || '',
            active: dept.active ?? true
          });
        },
        error: (err: Error) => {
          this.errorMessage = err.message;
        }
      });
    }
  }

  onSubmit(): void {
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.value;
    const payload: Department = {
      ...(this.isEdit && this.departmentId ? { departmentId: this.departmentId } : {}),
      departmentCode: (raw.departmentCode ?? '').trim(),
      departmentName: (raw.departmentName ?? '').trim(),
      description: (raw.description ?? '').trim(),
      active: Boolean(raw.active)
    };

    this.submitting = true;
    const req$ =
      this.isEdit && this.departmentId
        ? this.departmentService.update(this.departmentId, payload)
        : this.departmentService.create(payload);

    req$.subscribe({
      next: () => {
        this.submitting = false;
        this.router.navigate(['/departments']);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.submitting = false;
      }
    });
  }
}