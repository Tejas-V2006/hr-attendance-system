package com.hr.attendance.service;

import com.hr.attendance.entity.Department;
import com.hr.attendance.entity.Employee;
import com.hr.attendance.repository.AttendanceRepository;
import com.hr.attendance.repository.EmployeeRepository;
import com.hr.attendance.repository.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentService departmentService;
    private final LeaveRequestRepository leaveRequestRepository;
    private final AttendanceRepository attendanceRepository;

    public List<Employee> getAll(String search) {
        if (search != null && !search.isBlank()) {
            return employeeRepository
                    .findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmployeeCodeContainingIgnoreCase(
                            search, search, search);
        }
        return employeeRepository.findAll();
    }

    public Employee getById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Employee not found with id: " + id));
    }

    public Employee create(Employee employee) {
        if (employeeRepository.existsByEmployeeCodeIgnoreCase(employee.getEmployeeCode())) {
            throw new IllegalStateException("Employee code already exists: " + employee.getEmployeeCode());
        }
        if (employeeRepository.existsByEmailIgnoreCase(employee.getEmail())) {
            throw new IllegalStateException("Email already exists: " + employee.getEmail());
        }
        Department dept = departmentService.getById(employee.getDepartment().getDepartmentId());
        employee.setDepartment(dept);
        if (employee.getStatus() == null || employee.getStatus().isBlank()) {
            employee.setStatus("ACTIVE");
        }
        return employeeRepository.save(employee);
    }

    public Employee update(Long id, Employee updated) {
        Employee existing = getById(id);
        Department dept = departmentService.getById(updated.getDepartment().getDepartmentId());
        existing.setEmployeeCode(updated.getEmployeeCode());
        existing.setFirstName(updated.getFirstName());
        existing.setLastName(updated.getLastName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setDesignation(updated.getDesignation());
        existing.setJoiningDate(updated.getJoiningDate());
        existing.setDepartment(dept);
        if (updated.getStatus() != null && !updated.getStatus().isBlank()) {
            existing.setStatus(updated.getStatus().toUpperCase());
        }
        return employeeRepository.save(existing);
    }

    public Employee deactivate(Long id) {
        Employee existing = getById(id);
        existing.setStatus("INACTIVE");
        return employeeRepository.save(existing);
    }

    public void delete(Long id) {
        Employee existing = getById(id);
        boolean hasHistory = leaveRequestRepository.existsByEmployee_EmployeeId(id)
                || attendanceRepository.existsByEmployee_EmployeeId(id);
        if (hasHistory) {
            throw new IllegalStateException(
                    "Employee has leave or attendance history and cannot be deleted. Set status to INACTIVE instead.");
        }
        employeeRepository.delete(existing);
    }
}