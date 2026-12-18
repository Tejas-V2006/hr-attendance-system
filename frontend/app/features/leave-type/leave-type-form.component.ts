import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { LeaveType } from '../../../core/services/models/leave-type.model';
import { LeaveTypeService } from '../../../core/services/services/leave-type.service';

@Component({
  selector: 'app-leave-type-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './leave-type-form.component.html'
})
export class LeaveTypeFormComponent implements OnInit {
  form: FormGroup;
  leaveTypeId: number | null = null;
  isEdit = false;
  submitting = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private leaveTypeService: LeaveTypeService
  ) {
    this.form = this.fb.group({
      leaveName: ['', Validators.required],
      maxDaysPerYear: [12, [Validators.required, Validators.min(0)]],
      description: [''],
      active: [true]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.leaveTypeId = Number(idParam);
      this.isEdit = true;
      this.leaveTypeService.getById(this.leaveTypeId).subscribe({
        next: (lt: LeaveType) => {
          this.form.patchValue({
            leaveName: lt.leaveName,
            maxDaysPerYear: lt.maxDaysPerYear,
            description: lt.description || '',
            active: lt.active ?? true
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
    const payload: LeaveType = {
      leaveName: raw.leaveName.trim(),
      maxDaysPerYear: Number(raw.maxDaysPerYear),
      description: raw.description?.trim() || undefined,
      active: Boolean(raw.active)
    };

    this.submitting = true;
    const req$ =
      this.isEdit && this.leaveTypeId
        ? this.leaveTypeService.update(this.leaveTypeId, payload)
        : this.leaveTypeService.create(payload);

    req$.subscribe({
      next: () => {
        this.submitting = false;
        this.router.navigate(['/leave-types']);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.submitting = false;
      }
    });
  }
}
