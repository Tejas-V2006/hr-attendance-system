package com.hr.attendance.repository;

import com.hr.attendance.entity.LeaveType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeaveTypeRepository extends JpaRepository<LeaveType, Long> {
    boolean existsByLeaveCodeIgnoreCase(String leaveCode);
<<<<<<< HEAD
    List<LeaveType> findByLeaveNameContainingIgnoreCaseOrLeaveCodeContainingIgnoreCase(
            String leaveName, String leaveCode);
}
=======
    List<LeaveType> findByLeaveNameContainingIgnoreCaseOrLeaveCodeContainingIgnoreCase(String name, String code);
}
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
