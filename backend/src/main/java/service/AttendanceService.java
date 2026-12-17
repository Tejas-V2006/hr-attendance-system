package com.hr.attendance.service;

import com.hr.attendance.entity.Attendance;
import com.hr.attendance.entity.Employee;
import com.hr.attendance.repository.AttendanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeService employeeService;

    public List<Attendance> getAll(Long employeeId, LocalDate date, String month) {
        if (employeeId != null && month != null && !month.isBlank()) {
            YearMonth ym = YearMonth.parse(month);
            return attendanceRepository.findByEmployee_EmployeeIdAndAttendanceDateBetweenOrderByAttendanceDateAsc(
                    employeeId, ym.atDay(1), ym.atEndOfMonth());
        }
        if (date != null) {
            return attendanceRepository.findByAttendanceDateOrderByEmployee_FirstNameAsc(date);
        }
        return attendanceRepository.findAll();
    }

    public Attendance getById(Long id) {
        return attendanceRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Attendance record not found with id: " + id));
    }

    public Attendance create(Attendance attendance) {
        if (attendance == null) {
            throw new IllegalArgumentException("Attendance payload is required.");
        }
        if (attendance.getEmployee() == null || attendance.getEmployee().getEmployeeId() == null) {
            throw new IllegalArgumentException("Employee is required.");
        }
        if (attendance.getAttendanceDate() == null) {
            throw new IllegalArgumentException("Attendance date is required.");
        }

        validateTimes(attendance);
        Employee emp = employeeService.getById(attendance.getEmployee().getEmployeeId());

        if (attendanceRepository.existsByEmployee_EmployeeIdAndAttendanceDate(
                emp.getEmployeeId(), attendance.getAttendanceDate())) {
            throw new IllegalStateException(
                    "Attendance already recorded for employee " + emp.getEmployeeCode() + " on " + attendance.getAttendanceDate());
        }

        attendance.setEmployee(emp);
        return attendanceRepository.save(attendance);
    }

    public Attendance update(Long id, Attendance updated) {
        Attendance existing = getById(id);
        if (updated == null || updated.getEmployee() == null || updated.getEmployee().getEmployeeId() == null) {
            throw new IllegalArgumentException("Employee is required.");
        }
        if (updated.getAttendanceDate() == null) {
            throw new IllegalArgumentException("Attendance date is required.");
        }

        validateTimes(updated);
        Employee emp = employeeService.getById(updated.getEmployee().getEmployeeId());

        if (attendanceRepository.existsByEmployee_EmployeeIdAndAttendanceDateAndAttendanceIdNot(
                emp.getEmployeeId(), updated.getAttendanceDate(), id)) {
            throw new IllegalStateException(
                    "Duplicate attendance date for employee " + emp.getEmployeeCode() + " on " + updated.getAttendanceDate());
        }

        existing.setEmployee(emp);
        existing.setAttendanceDate(updated.getAttendanceDate());
        existing.setCheckIn(updated.getCheckIn());
        existing.setCheckOut(updated.getCheckOut());
        existing.setAttendanceStatus(updated.getAttendanceStatus());
        existing.setRemarks(updated.getRemarks());
        return attendanceRepository.save(existing);
    }

    public void delete(Long id) {
        Attendance existing = getById(id);
        attendanceRepository.delete(existing);
    }

    private void validateTimes(Attendance att) {
        if (att.getCheckIn() != null && att.getCheckOut() != null
                && att.getCheckOut().isBefore(att.getCheckIn())) {
            throw new IllegalArgumentException("Check-out time cannot be earlier than check-in time.");
        }
    }
}