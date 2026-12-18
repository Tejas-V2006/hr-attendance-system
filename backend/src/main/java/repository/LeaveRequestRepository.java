package com.hr.attendance.repository;

import com.hr.attendance.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
<<<<<<< HEAD
    boolean existsByEmployee_EmployeeId(Long employeeId);
    List<LeaveRequest> findByEmployee_EmployeeIdOrderByFromDateDesc(Long employeeId);

    @Query("""
            SELECT COUNT(l) > 0 FROM LeaveRequest l
            WHERE l.employee.employeeId = :employeeId
              AND l.status <> 'REJECTED'
              AND l.status <> 'CANCELLED'
              AND l.fromDate <= :toDate
              AND l.toDate >= :fromDate
              AND (:leaveRequestId IS NULL OR l.leaveRequestId <> :leaveRequestId)
            """)
=======

    boolean existsByEmployee_EmployeeId(Long employeeId);

    List<LeaveRequest> findByEmployee_EmployeeIdOrderByFromDateDesc(Long employeeId);

    @Query("""
        SELECT COUNT(lr) > 0 FROM LeaveRequest lr
        WHERE lr.employee.employeeId = :employeeId
          AND UPPER(lr.status) IN ('PENDING', 'APPROVED')
          AND (:excludeId IS NULL OR lr.leaveRequestId <> :excludeId)
          AND lr.fromDate <= :toDate
          AND lr.toDate >= :fromDate
    """)
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
    boolean existsOverlappingLeave(
            @Param("employeeId") Long employeeId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
<<<<<<< HEAD
            @Param("leaveRequestId") Long leaveRequestId);
}
=======
            @Param("excludeId") Long excludeId
    );
}
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
