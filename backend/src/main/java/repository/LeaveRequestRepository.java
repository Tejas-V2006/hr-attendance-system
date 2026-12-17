package com.hr.attendance.repository;

import com.hr.attendance.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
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
    boolean existsOverlappingLeave(
            @Param("employeeId") Long employeeId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
            @Param("leaveRequestId") Long leaveRequestId);
}
