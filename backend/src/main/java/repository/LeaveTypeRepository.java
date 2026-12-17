package com.hr.attendance.repository;

import com.hr.attendance.entity.LeaveType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeaveTypeRepository extends JpaRepository<LeaveType, Long> {
    boolean existsByLeaveCodeIgnoreCase(String leaveCode);
    List<LeaveType> findByLeaveNameContainingIgnoreCaseOrLeaveCodeContainingIgnoreCase(
            String leaveName, String leaveCode);
}
