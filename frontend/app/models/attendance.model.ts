import { Employee } from './employee.model';

export interface Attendance {
  attendanceId?: number;
  employeeId?: number;
  employee?: Employee | { employeeId?: number; firstName?: string; lastName?: string };
  attendanceDate: string;
  attendanceStatus: string;
  checkIn?: string;
  checkOut?: string;
  remarks?: string;
}
