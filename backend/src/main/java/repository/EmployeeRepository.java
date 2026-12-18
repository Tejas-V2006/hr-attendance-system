package com.hr.attendance.repository;

import com.hr.attendance.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByDepartment_DepartmentId(Long departmentId);
    List<Employee> findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmployeeCodeContainingIgnoreCase(
            String firstName, String lastName, String employeeCode);
<<<<<<< HEAD
}
=======
}
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
