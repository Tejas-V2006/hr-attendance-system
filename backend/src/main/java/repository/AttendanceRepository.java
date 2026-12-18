package com.hr.attendance.repository;

import com.hr.attendance.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
<<<<<<< HEAD
    boolean existsByEmployee_EmployeeId(Long employeeId);
    boolean existsByEmployee_EmployeeIdAndAttendanceDate(Long employeeId, LocalDate attendanceDate);
    boolean existsByEmployee_EmployeeIdAndAttendanceDateAndAttendanceIdNot(
            Long employeeId, LocalDate attendanceDate, Long attendanceId);
    List<Attendance> findByEmployee_EmployeeIdAndAttendanceDateBetweenOrderByAttendanceDateAsc(
            Long employeeId, LocalDate fromDate, LocalDate toDate);
    List<Attendance> findByAttendanceDateOrderByEmployee_FirstNameAsc(LocalDate attendanceDate);
}
=======

    boolean existsByEmployee_EmployeeId(Long employeeId);

    boolean existsByEmployee_EmployeeIdAndAttendanceDate(Long employeeId, LocalDate attendanceDate);

    boolean existsByEmployee_EmployeeIdAndAttendanceDateAndAttendanceIdNot(
            Long employeeId, LocalDate attendanceDate, Long attendanceId);

    List<Attendance> findByEmployee_EmployeeIdAndAttendanceDateBetweenOrderByAttendanceDateAsc(
            Long employeeId, LocalDate startDate, LocalDate endDate);

    List<Attendance> findByAttendanceDateOrderByEmployee_FirstNameAsc(LocalDate attendanceDate);
}
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
