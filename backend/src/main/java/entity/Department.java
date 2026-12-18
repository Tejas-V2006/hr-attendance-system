package com.hr.attendance.entity;

import jakarta.persistence.*;
<<<<<<< HEAD
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "department")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Department {
=======
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

@Entity
@Table(name = "department")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Department {

>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "department_id")
    private Long departmentId;

<<<<<<< HEAD
    @Column(name = "department_code", nullable = false, unique = true, length = 20)
    private String departmentCode;

    @Column(name = "department_name", nullable = false, length = 100)
    private String departmentName;

    @Column(nullable = false, length = 100)
    private String location;

    @Column(nullable = false)
    private Boolean active = true;
}
=======
    @NotBlank(message = "Department code is required")
    @Size(max = 20)
    @Column(name = "department_code", nullable = false, unique = true, length = 20)
    private String departmentCode;

    @NotBlank(message = "Department name is required")
    @Size(max = 100)
    @Column(name = "department_name", nullable = false, length = 100)
    private String departmentName;

    @NotBlank(message = "Description is required")
    @Size(max = 100)
    @Column(name = "description", nullable = false, length = 100)
    private String description;

    @NotNull
    @Column(name = "active", nullable = false)
    private Boolean active = true;
}
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
