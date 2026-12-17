package com.hr.attendance.service;

import com.hr.attendance.entity.Department;
import com.hr.attendance.repository.DepartmentRepository;
import com.hr.attendance.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    public List<Department> getAll(String search) {
        if (search != null && !search.isBlank()) {
            return departmentRepository
                    .findByDepartmentNameContainingIgnoreCaseOrDepartmentCodeContainingIgnoreCase(search, search);
        }
        return departmentRepository.findAll();
    }

    public Department getById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Department not found with id: " + id));
    }

    public Department create(Department department) {
        if (departmentRepository.existsByDepartmentCodeIgnoreCase(department.getDepartmentCode())) {
            throw new IllegalStateException("Department code already exists: " + department.getDepartmentCode());
        }
        if (department.getActive() == null) {
            department.setActive(true);
        }
        return departmentRepository.save(department);
    }

    public Department update(Long id, Department updated) {
        Department existing = getById(id);
        existing.setDepartmentCode(updated.getDepartmentCode());
        existing.setDepartmentName(updated.getDepartmentName());
        
        return departmentRepository.save(existing);
    }

    public void delete(Long id) {
        Department existing = getById(id);
        if (employeeRepository.existsByDepartment_DepartmentId(id)) {
            throw new IllegalStateException("Cannot delete department with assigned employees; deactivate it instead.");
        }
        departmentRepository.delete(existing);
    }
}