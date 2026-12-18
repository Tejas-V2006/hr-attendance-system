package com.hr.attendance.repository;

import com.hr.attendance.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
    boolean existsByDepartmentCodeIgnoreCase(String departmentCode);
<<<<<<< HEAD
    List<Department> findByDepartmentNameContainingIgnoreCaseOrDepartmentCodeContainingIgnoreCase(
            String departmentName, String departmentCode);
}
=======
    List<Department> findByDepartmentNameContainingIgnoreCaseOrDepartmentCodeContainingIgnoreCase(String name, String code);
}
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
