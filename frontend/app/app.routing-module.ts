import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { DepartmentListComponent } from './features/departments/department-list/department-list.component';
import { DepartmentFormComponent } from './features/departments/department-form/department-form.component';
import { EmployeeListComponent } from './features/employees/employee-list/employee-list.component';
import { EmployeeFormComponent } from './features/employees/employee-form/employee-form.component';
import { EmployeeDetailComponent } from './features/employees/employee-detail/employee-detail.component';
import { LeaveTypeListComponent } from './features/leave-types/leave-type-list/leave-type-list.component';
import { LeaveTypeFormComponent } from './features/leave-types/leave-type-form/leave-type-form.component';
import { LeaveRequestListComponent } from './features/leave-requests/leave-request-list/leave-request-list.component';
import { LeaveRequestFormComponent } from './features/leave-requests/leave-request-form/leave-request-form.component';
import { AttendanceEntryComponent } from './features/attendance/attendance-entry/attendance-entry.component';
import { AttendanceMonthlyComponent } from './features/attendance/attendance-monthly/attendance-monthly.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },

  { path: 'departments', component: DepartmentListComponent },
  { path: 'departments/new', component: DepartmentFormComponent },
  { path: 'departments/:id/edit', component: DepartmentFormComponent },

  { path: 'employees', component: EmployeeListComponent },
  { path: 'employees/new', component: EmployeeFormComponent },
  { path: 'employees/:id', component: EmployeeDetailComponent },
  { path: 'employees/:id/edit', component: EmployeeFormComponent },

  { path: 'leave-types', component: LeaveTypeListComponent },
  { path: 'leave-types/new', component: LeaveTypeFormComponent },
  { path: 'leave-types/:id/edit', component: LeaveTypeFormComponent },

  { path: 'leave-requests', component: LeaveRequestListComponent },
  { path: 'leave-requests/new', component: LeaveRequestFormComponent },

  { path: 'attendance', component: AttendanceMonthlyComponent },
  { path: 'attendance/entry', component: AttendanceEntryComponent },
  { path: 'attendance/monthly', component: AttendanceMonthlyComponent },

  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
