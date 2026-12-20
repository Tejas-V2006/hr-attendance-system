import { Department } from './department.model';

export interface Employee {
  employeeId?: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  designation?: string;
  joiningDate: string;
  departmentId?: number;
  department?: Department | { departmentId?: number; departmentName?: string };
  status?: string;
}
