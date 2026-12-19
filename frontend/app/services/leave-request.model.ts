import { Employee } from './employee.model';
import { LeaveType } from './leave-type.model';

export interface LeaveRequest {
  leaveRequestId?: number;
  employeeId?: number;
  employee?: Employee | { employeeId?: number; firstName?: string; lastName?: string };
  leaveTypeId?: number;
  leaveType?: LeaveType | { leaveTypeId?: number; leaveName?: string };
  fromDate: string;
  toDate: string;
  reason?: string;
  status?: string;
  remarks?: string;
}

export interface LeaveReviewPayload {
  status: string;
  remarks?: string;
}
